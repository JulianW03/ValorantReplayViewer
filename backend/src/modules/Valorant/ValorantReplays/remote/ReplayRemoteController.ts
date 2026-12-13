import {
    Body,
    NotFoundException,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    Post,
    UseGuards,
} from '@nestjs/common';
import {
    ApiAcceptedResponse,
    ApiBody,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
} from '@nestjs/swagger';
import { createZodDto, ZodValidationPipe } from 'nestjs-zod';
import { ReplayManager } from '@/modules/Valorant/ValorantReplays/storage/ReplayManager';
import { DownloadCanceledError } from '@/modules/Valorant/ValorantReplays/storage/ReplayStorageErrors';
import { ProductSessionGuard, RequiredProduct } from '@/modules/ProductSessionModule/ProductSessionGuard';
import {
    type DownloadPartsRequest,
    DownloadPartsRequestSchema,
    type DownloadStateDTO,
    DownloadStateDTOSchema,
    ImportFlowIdSchema,
    type MatchIdParam,
    MatchIdParamSchema,
    type MatchPart,
} from '@vrv/shared';

class DownloadStateModel extends createZodDto(DownloadStateDTOSchema) {
}

class DownloadPartsRequestModel extends createZodDto(DownloadPartsRequestSchema) {
}

@RequiredProduct('valorant')
@UseGuards(ProductSessionGuard)
@Controller({
    path: 'plugins/replay/remote',
})
export class ReplayRemoteController {
    private readonly logger = new Logger(ReplayRemoteController.name);

    constructor(
        protected readonly replayManager: ReplayManager,
    ) {
    }

    @Post('matches/recent/:matchId/download')
    @ApiOperation({
        summary: 'Trigger replay download',
        description: 'Starts downloading the given parts of a match, or every part when none are given.',
    })
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiBody({ type: DownloadPartsRequestModel, required: false })
    @ApiAcceptedResponse({
        description: 'Download triggered.',
    })
    triggerDownload(
        @Param(new ZodValidationPipe(MatchIdParamSchema)) { matchId }: MatchIdParam,
        @Body(new ZodValidationPipe(DownloadPartsRequestSchema)) { parts }: DownloadPartsRequest,
    ): void {
        this.startDownload(matchId, false, parts);
    }

    @Post('matches/recent/:matchId/download/retry')
    @ApiOperation({
        summary: 'Retry replay download',
        description: 'Retries the given failed parts of a match, or every part when none are given.',
    })
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiBody({ type: DownloadPartsRequestModel, required: false })
    retryDownload(
        @Param(new ZodValidationPipe(MatchIdParamSchema)) { matchId }: MatchIdParam,
        @Body(new ZodValidationPipe(DownloadPartsRequestSchema)) { parts }: DownloadPartsRequest,
    ): void {
        this.startDownload(matchId, true, parts);
    }

    @Post('matches/recent/:matchId/download/cancel')
    @ApiOperation({
        summary: 'Cancel replay download',
        description:
            'Cancels the running download of a match and waits until it has stopped. Parts that were not stored yet ' +
            'go back to MISSING. Does nothing when the match is not downloading.',
    })
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse({ description: 'No download of this match is running anymore.' })
    async cancelDownload(
        @Param(new ZodValidationPipe(MatchIdParamSchema)) { matchId }: MatchIdParam,
    ): Promise<void> {
        await this.replayManager.cancelDownload(matchId);
    }

    @Get('matches/recent/:matchId/download/state')
    @ApiOperation({
        summary: 'Get download state',
        description: 'Returns current status of a replay download job.',
    })
    @ApiOkResponse({ type: DownloadStateModel })
    @ApiNotFoundResponse({ description: 'No download known for this match.' })
    getDownloadState(
        @Param(new ZodValidationPipe(MatchIdParamSchema)) { matchId }: MatchIdParam,
    ): DownloadStateDTO {
        const entryView = this.replayManager.getKeyView(matchId);
        if (entryView === null) {
            throw new NotFoundException(`No download job found for match ${matchId}`);
        }
        return entryView;
    }

    private startDownload(matchId: string, retry: boolean, parts: readonly MatchPart[] | undefined): void {
        this.replayManager
            .triggerDownload(matchId, ImportFlowIdSchema.enum.MANUAL_DOWNLOAD, retry, parts)
            .catch((e) => {
                if (e instanceof DownloadCanceledError) {
                    this.logger.debug(e.message);
                    return;
                }
                this.logger.warn(`Download of match ${matchId} did not complete`, e);
            });
    }
}
