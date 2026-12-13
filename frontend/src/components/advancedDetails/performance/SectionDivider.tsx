export function SectionDivider({ title, children }: { title: string; children?: React.ReactNode }) {
    return (
        <div className={'flex items-center gap-3'}>
            <h3 className={'text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground'}>{title}</h3>
            <div className={'h-px flex-1 bg-border'} />
            {children}
        </div>
    );
}
