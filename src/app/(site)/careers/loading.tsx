import { Sk, SkLines, SkOrangeHero, SkPage } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <SkPage label="Loading Careers…">
      <SkOrangeHero height="h-[420px]" />
      <section className="max-w-5xl mx-auto px-6 py-16 space-y-5">
        <div className="flex flex-col items-center gap-3 mb-8"><Sk className="h-4 w-32" /><Sk className="h-9 w-2/3" /><Sk className="h-4 w-1/2" /></div>
        {[0, 1, 2].map((i) => <div key={i} className="rounded-3xl border border-slate-100 p-6 space-y-3"><Sk className="h-7 w-1/2" /><Sk className="h-4 w-1/3" /><SkLines lines={2} /></div>)}
      </section>
    </SkPage>
  );
}
