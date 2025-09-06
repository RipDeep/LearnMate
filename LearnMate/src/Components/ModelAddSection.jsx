import React from 'react'
import model from '../assets/model4.png';
import modelPage from '../assets/modelPage.png';
import { BookOpenText } from 'lucide-react';

function ModelAddSection() {
    return (
        <div className='  px-5 py-3 flex flex-col md:flex-row justify-center md:justify-between w-screen bg-[#EEFBF2] min-h-25'>
  {/* Left Content */}
  <div className='pt-20 md:p-[60px] w-full md:w-3/3 flex flex-col justify-center items-center md:items-start text-center md:text-left relative px-4 sm:px-5 py-6 md:py-18'>
    <img 
      src={modelPage} 
      className='w-26 left-33 sm:w-30 md:w-47 absolute md:-top-10 md:left-14 -top-7 sm:-top-9 sm:left-6' 
      alt=""  
    />
    <h3 className='text-[#2E9355] font-bold tracking-wide mt-2 text-xl sm:text-2xl md:text-2xl'>
      Start your favourite course
    </h3>
    <h1 className='text-3xl sm:text-4xl md:text-5xl leading-snug md:leading-relaxed font-bold mt-2'>
      Now learning from anywhere, and build your{' '}
      <span className='text-[#2E9355] border-b-2 md:border-b-3 font-extrabold'>
        bright career.
      </span>
    </h1>
    <h5 className='text-base sm:text-lg md:text-xl mt-4 md:mt-5 tracking-wide font-normal max-w-xs sm:max-w-md md:max-w-none'>
      Access high-quality courses online and gain the skills you need to succeed in today's world.
    </h5>
  </div>

  {/* Right Content */}
  <div className='w-full md:w-7/10 mt-8 md:mt-0 flex flex-col items-center relative'>
    <div className='bg-[#2E9355] rounded-full p-6 sm:p-8 md:p-10 w-30 h-30 sm:w-40 md:w-[150px] sm:h-40 md:h-[150px] text-white flex flex-col justify-center items-center mb-6 md:mb-0 absolute right-0 -top-13 md:right-[80%] md:top-[20%] z-20'>
      <BookOpenText className='mb-0 w-10 h-10 absolute top-2' size={28} sm={32} md={35} />
      <h2 className='text-xl sm:text-2xl md:text-2xl mt-8 font-semibold'>1,253</h2>
      <h2 className='text-lg sm:text-xl md:text-[1.7rem]'>courses</h2>
    </div>
    <img 
      src={model} 
      alt="" 
      className='w-66 sm:w-72 md:w-[355px] relative md:-right-8 z-0' 
    />
  </div>
</div>

    )
}

export default ModelAddSection
