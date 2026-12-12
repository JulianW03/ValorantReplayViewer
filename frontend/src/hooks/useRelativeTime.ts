import {useEffect, useState} from 'react'
import {formatDistanceToNow} from 'date-fns'

const ONE_WEEK_MIN = 60 * 24 * 7

function isTooOldToRefresh(diffMin: number): boolean {
    return diffMin > ONE_WEEK_MIN
}

export function useRelativeTime(millis: number): string {
    const [, forceRerender] = useState(0)

    useEffect(() => {
        const diffMin = (Date.now() - millis) / 60_000
        if (isTooOldToRefresh(diffMin)) return
        const interval = diffMin < 60 ? 60_000 : 5 * 60_000
        const id = setInterval(() => forceRerender(n => n + 1), interval)
        return () => clearInterval(id)
    }, [millis])

    return formatDistanceToNow(new Date(millis), {addSuffix: true})
}
