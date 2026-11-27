import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

import './TVCrew.css'

function TVCrew({ crew }) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!crew.length) return null

  return (
    <section className='tv-crew'>
      <div
        className={`tv-crew__header ${
          isExpanded ? 'tv-crew__header--expanded' : ''
        }`}
      >
        <h2>Crew</h2>

        <button
          className='tv-crew__toggle'
          type='button'
          onClick={() => setIsExpanded((previous) => !previous)}
          aria-expanded={isExpanded}
          aria-controls='tv-crew-list'
          aria-label={isExpanded ? 'Hide key crew' : 'Show key crew'}
        >
          <ChevronDown
            size={20}
            className={isExpanded ? 'tv-crew__icon--expanded' : ''}
          />
        </button>
      </div>

      <div
        className='tv-crew__list'
        id='tv-crew-list'
        hidden={!isExpanded}
      >
        {crew.map((person) => (
          <article className='tv-crew__person' key={person.id}>
            <div className='tv-crew__info'>
              <h3>{person.name}</h3>
              <p>{person.jobs.join(', ')}</p>
            </div>

            <span className='tv-crew__department'>
              {person.department}
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}

export default TVCrew