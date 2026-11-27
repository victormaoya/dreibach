import './TVSeasons.css'

function TVSeasons({
  seasons,
  selectedSeason,
  onSeasonChange,
  seasonData,
  seasonLoading,
  seasonError,
  onRetry,
}) {
  const selectedSeasonInfo = seasons.find(
    (season) => season.seasonNumber === selectedSeason,
  )

  if (!seasons.length) return null

  return (
    <section className='tv-seasons'>
      <div className='tv-seasons__header'>
        <h2>Seasons & Episodes</h2>

        <select
          className='tv-seasons__select'
          value={selectedSeason}
          onChange={(event) => onSeasonChange(Number(event.target.value))}
          aria-label='Select a season'
        >
          {seasons.map((season) => (
            <option key={season.id} value={season.seasonNumber}>
              {season.name}
            </option>
          ))}
        </select>
      </div>

      {selectedSeasonInfo && (
        <div className='tv-seasons__overview'>
          <div className='tv-seasons__poster'>
            {(seasonData?.poster || selectedSeasonInfo.poster) && (
              <img
                src={seasonData?.poster || selectedSeasonInfo.poster}
                alt={`${selectedSeasonInfo.name} poster`}
                loading='lazy'
                decoding='async'
              />
            )}
          </div>

          <div className='tv-seasons__info'>
            <h3>{selectedSeasonInfo.name}</h3>

            <p>
              {seasonData?.overview ||
                selectedSeasonInfo.overview ||
                'No season overview available.'}
            </p>

            <div className='tv-seasons__meta'>
              <span>
                {seasonData?.episodeCount ?? selectedSeasonInfo.episodeCount}{' '}
                Episodes
              </span>

              <span>
                {seasonData?.airDate ||
                  selectedSeasonInfo.airDate ||
                  'Air date unknown'}
              </span>
            </div>
          </div>
        </div>
      )}

      {seasonLoading && (
        <div className='tv-seasons__state' role='status'>
          <span className='tv-seasons__loader' />
          <p>Loading episodes...</p>
        </div>
      )}

      {seasonError && (
        <div
          className='tv-seasons__state tv-seasons__state--error'
          role='alert'
        >
          <p>We couldn't load this season. Please try again later.</p>

          <button
            className='tv-seasons__retry'
            type='button'
            onClick={onRetry}
          >
            Try Again
          </button>
        </div>
      )}

      {!seasonLoading &&
        !seasonError &&
        seasonData &&
        seasonData.episodes.length === 0 && (
          <div className='tv-seasons__state'>
            <p>No episode information is available for this season.</p>
          </div>
        )}

      {seasonData?.episodes?.length > 0 && (
        <div className='tv-seasons__episodes'>
          {seasonData.episodes.map((episode) => (
            <article className='tv-seasons__episode' key={episode.id}>
              <div className='tv-seasons__episode-still'>
                {episode.still ? (
                  <img
                    src={episode.still}
                    alt={episode.name}
                    loading='lazy'
                    decoding='async'
                  />
                ) : (
                  <span>No Image Available</span>
                )}
              </div>

              <div className='tv-seasons__episode-info'>
                <h3>
                  {episode.episodeNumber}. {episode.name}
                </h3>
                <div className='tv-seasons__episode-meta'>
                  {episode.airDate && <span>{episode.airDate}</span>}

                  {episode.runtime && <span>{episode.runtime} min</span>}

                  {episode.rating > 0 && (
                    <span>★ {episode.rating.toFixed(1)}</span>
                  )}
                </div>

                {episode.overview && <p>{episode.overview}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default TVSeasons
