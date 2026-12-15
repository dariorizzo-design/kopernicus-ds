import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '@ds/components/SearchBar/SearchBar';
import { FAQ, type FaqItem } from '../data/mock';
import { matchesQuery } from '../features/search';
import { PageHeader } from '../layout/PageHeader';

/** Centro assistenza: domande frequenti per argomento, con ricerca. Una risposta aperta alla volta. */
export function CentroAssistenza() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const groups = FAQ.map(g => ({ ...g, items: g.items.filter((i: FaqItem) => matchesQuery(query, [i.question, i.answer, g.title])) })).filter(g => g.items.length > 0);

  return (
    <div className="page">
      <PageHeader title="Centro assistenza" />
      <div className="faq__search">
        <SearchBar label="Cerca una domanda" placeholder="Cerca una domanda…" value={query} onValueChange={setQuery} />
      </div>
      {groups.length === 0 ? (
        <p className="page__placeholder">Nessun risultato per «{query.trim()}»</p>
      ) : (
        groups.map(g => (
          <section key={g.title} className="faq__group" aria-label={g.title}>
            <h2 className="faq__title">{g.title}</h2>
            <div className="accordion">
              {g.items.map(i => {
                const isOpen = open === i.id;
                return (
                  <div key={i.id} className="accordion-item">
                    <h3 className="accordion-header">
                      <button type="button" className={`accordion-button${isOpen ? '' : ' collapsed'}`} aria-expanded={isOpen} aria-controls={`${i.id}-body`} onClick={() => setOpen(isOpen ? null : i.id)}>
                        {i.question}
                      </button>
                    </h3>
                    <div id={`${i.id}-body`} className={`accordion-collapse collapse${isOpen ? ' show' : ''}`} role="region">
                      <div className="accordion-body">
                        <p className="faq__answer">{i.answer}</p>
                        {i.links && (
                          <p className="faq__links">
                            {i.links.map(l => <Link key={l.to} to={l.to}>{l.label}</Link>)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
