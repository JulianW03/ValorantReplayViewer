## Changelog Version 0.12.0
### Performance
Saved matches now have a "Performance" tab showing Riot's performance score for every player,
including how it compares to the score distribution and a per-round breakdown of what
contributed to it.
This is a best estimate stat view as Riot's naming scheme here is horrible in the backend.

### Versus
The Versus tab was reworked: pick one player from each team to see how many duels each of
them won, and a round-by-round killfeed of their fights including the weapon or ability used.
There may still be issues with agents abilities killing someone because weapons granted by abilities (chamber ult for example) have a weapon id that I cannot look up nicely through Valorant API.
This might be an issue in the future for new agents.

### Auto Archive
Auto-archive notifications and the Recent Matches list now show a progress ring for the
stats and replay downloads. This should fix the issue where auto-downloads (or downloads in general)
would show up as failed even though parts of the download worked.

### UI
Some of the UI has been changed to reduce visual clutter and descriptions that weren't really needed.

### Downloads
You can now cancel downloads if you feel like they are taking too long.