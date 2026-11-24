import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css'

function Pagination({
  page,
  totalPages,
  onPrevious,
  onNext
}) {
  return (
    <nav className='pagination' aria-label='Pagination'>
      <button
        className='pagination__button'
        type='button'
        onClick={onPrevious}
        disabled={page <= 1}
        aria-label='Previous page'
      >
        <ChevronLeft size={18} />
        <span>Previous</span>
      </button>

      <span className='pagination__status' aria-live='polite'>
        Page {page} of {totalPages}
      </span>

      <button
        className='pagination__button'
        type='button'
        onClick={onNext}
        disabled={page >= totalPages}
        aria-label='Next page'
      >
        <span>Next</span>
        <ChevronRight size={18} />
      </button>
    </nav>
  )
}

export default Pagination