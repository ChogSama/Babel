import { LanguageCard } from '../components/UI';
import { Icon } from '../components/Icons';

export function LanguageSelectScreen({ languages, onSelect, onBack }) {
  const unlocked = languages.filter(l => l.unlocked);
  const locked = languages.filter(l => !l.unlocked);

  const expeditionStages = [
    { phase: 'Discovery',     icon: 'eye',       desc: 'First contact with the language' },
    { phase: 'Recognition',   icon: 'lightbulb', desc: 'Identify familiar patterns' },
    { phase: 'Comprehension', icon: 'brain',     desc: 'Understand sentence structure' },
    { phase: 'Independence',  icon: 'unlock',    desc: 'Decode with less help' },
    { phase: 'Mastery',       icon: 'star',      desc: 'Answer without assistance' },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container">
        <header style={{ marginBottom: '28px' }} className="animate-fadeIn">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: '12px' }}>
            <Icon name="arrowLeft" size={15} />
            <span>Back</span>
          </button>
          <h1 style={{ marginBottom: '6px' }}>Language Expedition</h1>
          <p style={{ color: 'var(--clr-text-muted)' }}>
            Select a language to begin your deciphering journey
          </p>
        </header>

        {/* Unlocked Languages */}
        <section style={{ marginBottom: '40px' }} aria-labelledby="heading-available-langs">
          <div className="flex items-center gap-3" style={{ marginBottom: '16px' }}>
            <h2 id="heading-available-langs" style={{ fontSize: '1.15rem' }}>Available Languages</h2>
            <span className="badge badge-success">{unlocked.length} unlocked</span>
          </div>
          <div className="grid-auto-cards">
            {unlocked.map(lang => (
              <LanguageCard key={lang.id} language={lang} onClick={onSelect} />
            ))}
          </div>
        </section>

        {/* Locked Languages */}
        {locked.length > 0 && (
          <section style={{ marginBottom: '40px' }} aria-labelledby="heading-locked-langs">
            <div className="flex items-center gap-3" style={{ marginBottom: '16px' }}>
              <h2 id="heading-locked-langs" style={{ fontSize: '1.15rem', color: 'var(--clr-text-muted)' }}>Coming Soon</h2>
              <span className="badge badge-neutral">{locked.length} locked</span>
            </div>
            <div className="grid-auto-cards">
              {locked.map(lang => (
                <LanguageCard key={lang.id} language={lang} />
              ))}
            </div>
          </section>
        )}

        {/* How It Works */}
        <section className="card" aria-labelledby="heading-how-expedition">
          <div className="flex items-center gap-2" style={{ marginBottom: '16px', color: 'var(--clr-primary-light)' }}>
            <Icon name="map" size={18} />
            <h2 id="heading-how-expedition" style={{ fontSize: '1rem', color: 'var(--clr-primary-light)' }}>
              How Language Expedition Works
            </h2>
          </div>
          <div className="grid-5">
            {expeditionStages.map((step, i) => (
              <div key={i} className="surface-row text-center" style={{ padding: '14px 10px' }}>
                <div style={{ color: 'var(--clr-primary-light)', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                  <Icon name={step.icon} size={20} />
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
                  {step.phase}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)', lineHeight: 1.4 }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
