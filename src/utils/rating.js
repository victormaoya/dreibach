export const DEFAULT_PRIOR_STRENGTH = 1000
export const DEFAULT_REFERENCE_AVERAGE = 7.246

export function calculateWeightedRating(
  movie,
  {
    priorStrength = DEFAULT_PRIOR_STRENGTH,
    referenceAverage = DEFAULT_REFERENCE_AVERAGE,
  } = {},
) {
  if (priorStrength < 0) {
    throw new Error('Prior strength cannot be negative.')
  }

  if (
    !Number.isFinite(referenceAverage) ||
    referenceAverage < 0 ||
    referenceAverage > 10
  ) {
    throw new Error('Reference average must be between 0 and 10.')
  }

  const rating = Number(movie.vote_average)
  const votes = Number(movie.vote_count)

  if (!Number.isFinite(rating) || !Number.isFinite(votes)) {
    throw new Error('Rating and vote count must be valid numbers.')
  }

  if (rating < 0 || rating > 10 || votes < 0) {
    throw new Error('Rating or vote count is outside the valid range.')
  }

  const totalWeight = votes + priorStrength

  if (totalWeight === 0) {
    return referenceAverage
  }

  return (
    (votes / totalWeight) * rating +
    (priorStrength / totalWeight) * referenceAverage
  )
}
