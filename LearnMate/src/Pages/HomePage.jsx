import React from 'react'
import Navbar from '../Components/Navbar'
import ModelAddSection from '../Components/ModelAddSection'
import BoostStudy from '../Components/BoostStudy'
import HeroSection from '../Components/HeroSection'
import WorkingComp from '../Components/workingComp'
import Footer from '../Components/Footer'
import ScrollToTopButton from '../Components/ScrollToTopButton'


function HomePage() {
    return (
        <div>
            {/* navbar */}
            <Navbar />
            {/* bodyContent */}
            <ModelAddSection/>
            {/* BoostStudy section */}
            <BoostStudy/>
            {/* Hero Section */}
            <HeroSection/>
            {/* workingComp */}
            <WorkingComp/>
            {/* footer part */}
            <Footer/>
            {/* scroll-to-top */}
            <ScrollToTopButton />
        </div>
    )
}

export default HomePage
