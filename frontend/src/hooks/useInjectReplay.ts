import { useNavigate } from 'react-router-dom';
import { useProductSession, useShippingVersion, useStartInject } from '@/lib/queries';
import { checkCompatibility, VersionComparisonResult } from '@/lib/VersionUtils';
import type { ReplayMetadataV2 } from '@vrv/shared';

type DisabledInfo = {
    isDisabled: boolean;
    tooltip: string | null;
};

type GetDisabledInfoParams = {
    isInjecting: boolean;
    hasReplay: boolean;
    currentGameVersion: string | null;
    replayGameVersion: string | null;
    sessionAvailable: boolean;
};

const getDisabledInfo = ({
                             isInjecting,
                             hasReplay,
                             currentGameVersion,
                             replayGameVersion,
                             sessionAvailable,
                         }: GetDisabledInfoParams): DisabledInfo => {
    if (isInjecting) {
        return {
            isDisabled: true,
            tooltip: 'Injecting…',
        };
    }

    if (!hasReplay) {
        return {
            isDisabled: true,
            tooltip: 'No replay saved',
        };
    }

    if (!sessionAvailable) {
        return {
            isDisabled: true,
            tooltip: 'VALORANT is not running',
        };
    }

    if (checkCompatibility(currentGameVersion, replayGameVersion) === VersionComparisonResult.INCOMPATIBLE) {
        return {
            isDisabled: true,
            tooltip: 'Incompatible with the current patch',
        };
    }

    return {
        isDisabled: false,
        tooltip: null,
    };
};

export const useInjectReplay = (replay: ReplayMetadataV2) => {
    const navigate = useNavigate();
    const { mutate: startInject, isPending: isInjecting } = useStartInject();
    const shippingVersion = useShippingVersion();
    const session = useProductSession('valorant');

    const disabledInfo = getDisabledInfo({
        isInjecting,
        hasReplay: !!replay?.replayFileMetadata,
        currentGameVersion: shippingVersion,
        replayGameVersion: replay?.riotMatchMetadata?.matchMetadata?.matchInfo?.gameVersion ?? null,
        sessionAvailable: !!session,
    });

    return {
        isInjecting,
        disabledInfo,
        inject: () =>
            startInject(replay.uuid, {
                onSuccess: () => navigate('/injector'),
            }),
    };
};