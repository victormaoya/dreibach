import { AlertCircle, RefreshCw } from 'lucide-react'
import './ErrorState.css'

function ErrorState({ message, onRetry }) {
  return (
    <div className='error-state' role='alert'>
      <div className='error-state__icon'>
        <AlertCircle size={24} />
      </div>

      <h3 className='error-state__title'>Something went wrong</h3>

      <p className='error-state__message'>
        {message || "We couldn't load the results. Please try again."}
      </p>

      <button className='error-state__button' type='button' onClick={onRetry}>
        <RefreshCw size={16} />
        Try again
      </button>
    </div>
  )
}

export default ErrorState
