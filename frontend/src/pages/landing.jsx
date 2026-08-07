import React from 'react'
import landingImage from '../assets/image/landingPage1.png'

export default function Landing() {
  return (
    <div className="h-[calc(100vh-5rem)] bg-black pt-20">
      <div className="w-full h-full overflow-hidden">
        <img
          src={landingImage}
          alt="Landing"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
}
