import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import {
    type SocialPresenceRegistryDTO,
    SocialPresenceRegistrySchema,
    type ValorantPresenceDTO,
    ValorantPresenceSchema,
} from '@vrv/shared';
import { SocialPresenceManager } from '@/modules/SocialPresence/SocialPresenceManager';

class SocialPresenceRegistryModel extends createZodDto(SocialPresenceRegistrySchema) {
}

class ValorantPresenceModel extends createZodDto(ValorantPresenceSchema) {
}

@Controller({
    path: 'caching/valorant/multigame-presences',
    version: '1',
})
export class SocialPresenceController {
    constructor(
        private readonly socialPresenceManager: SocialPresenceManager,
    ) {
    }

    @Get('')
    @ApiOkResponse({ type: SocialPresenceRegistryModel })
    public async getMultigamePresences(): Promise<SocialPresenceRegistryDTO | null> {
        return this.socialPresenceManager.getView();
    }

    @Get(':productId')
    @ApiOkResponse({ type: ValorantPresenceModel })
    public async getMultigamePresenceByProductId(
        @Param('productId') productId: string,
    ): Promise<ValorantPresenceDTO> {
        const presence = this.socialPresenceManager.getKeyView(productId);
        if (!presence) {
            throw new NotFoundException();
        }
        return presence;
    }
}
