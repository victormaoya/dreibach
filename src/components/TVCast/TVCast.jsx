import './TVCast.css'

function TVCast({ cast }) {
  if (!cast.length) return null

  return (
    <section className='tv-cast'>
      <div className='tv-cast__header'>
        <h2>Cast</h2>
      </div>

      <div className='tv-cast__grid'>
        {cast.map((person) => (
          <article className='tv-cast__person' key={person.id}>
            <div className='tv-cast__portrait'>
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

            <div className='tv-cast__info'>
              <h3>{person.name}</h3>
              <p>{person.character}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default TVCast