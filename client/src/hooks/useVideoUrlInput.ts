import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { authstore } from '../utils/zustand_store'
import { validateUrlfunction } from '../lib/UrlValidation'

export function useVideoUrlInput() {
  const navigate = useNavigate()
  const isAuthenticated = authstore((state) => state.isAuthenticated)
  const [url, setUrl] = useState('')

  const submit = async() => {
   try {
      // Await the validation; it throws if invalid
      await validateUrlfunction(url);
      // If validation passes, navigate
      if (isAuthenticated) {
        navigate({ to: '/dashboard', search: { url } });
      } else {
        navigate({ to: '/login' });
      }
    } catch (error) {
      // Show a user-friendly alert
      alert('Invalid URL. Please enter a valid YouTube link.');
      // console.error('Validation error:', error);
    }
  };

  return { url, setUrl, submit };
}
