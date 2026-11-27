import './TVCreators.css'

function TVCreators({ creators }) {
  if (!creators.length) return null

  return (
    <section className='tv-creators'>
      <div className='tv-creators__header'>
        <h2>Created By</h2>
      </div>

      <div className='tv-creators__grid'>
        {creators.map((person) => (
          <article className='tv-creators__person' key={person.id}>
            <div className='tv-creators__portrait'>
              {person.profile ? (
                <img 
                  src={person.profile}
                  alt={person.name}
                  loading='lazy'
                  decoding='async'
                />
              ) : (
                <span>{person.name.charAt(0)}</span>
              )}
            </div>

            <div className='tv-creators__info'>
              <h3>{person.name}</h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default TVCreators