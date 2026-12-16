import { cn } from '@/lib/cn'

type TabsProps<T extends { label: string }> = { tabs: T[]; current: T; onChange: (tab: T) => void }

export const Tabs = <T extends { label: string }>({ tabs, current, onChange }: TabsProps<T>) => (
  <div role="tablist" className="scrollbar-hide mb-4 flex gap-6 overflow-x-auto border-b border-slate-200 px-1">
    {tabs.map((tab) => (
      <button
        key={tab.label}
        type="button"
        role="tab"
        aria-selected={tab === current}
        onClick={() => onChange(tab)}
        className={cn(
          'whitespace-nowrap border-b-2 pb-2.5 text-[15px]',
          tab === current
            ? 'border-brand-600 font-semibold text-brand-700'
            : 'border-transparent text-slate-600 hover:text-slate-900',
        )}
      >
        {tab.label}
      </button>
    ))}
  </div>
)
