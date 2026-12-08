import { describe, expect, it } from 'vitest';
import { availableParts, downloadableParts, isTracked, PartDownloadState } from '@vrv/shared';

const { MISSING, DOWNLOADING, STORED, FAILED } = PartDownloadState;
const withReplay = availableParts({ isReplayRecorded: true });
const withoutReplay = availableParts({ isReplayRecorded: false });

describe('match parts', () => {
    it('offers every available part of a match that is not stored yet', () => {
        expect(downloadableParts(undefined, withReplay)).toEqual(['stats', 'replay']);
        expect(downloadableParts(undefined, withoutReplay)).toEqual(['stats']);
    });

    it('offers missing and failed parts, but not stored or downloading ones', () => {
        expect(downloadableParts({ stats: STORED, replay: FAILED }, withReplay)).toEqual(['replay']);
        expect(downloadableParts({ stats: MISSING, replay: DOWNLOADING }, withReplay)).toEqual(['stats']);
    });

    it('tracks a match once any available part is stored, failed or downloading', () => {
        expect(isTracked(undefined, withReplay)).toBe(false);
        expect(isTracked({ stats: MISSING, replay: MISSING }, withReplay)).toBe(false);
        expect(isTracked({ stats: STORED, replay: MISSING }, withReplay)).toBe(true);
        expect(isTracked({ stats: MISSING, replay: FAILED }, withReplay)).toBe(true);
        expect(isTracked({ stats: DOWNLOADING, replay: MISSING }, withReplay)).toBe(true);
    });

    it('ignores the state of a part the match does not have', () => {
        expect(isTracked({ stats: MISSING, replay: FAILED }, withoutReplay)).toBe(false);
    });
});
