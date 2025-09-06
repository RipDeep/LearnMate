const courses = [
    {
        id: 1,
        thumbnail:
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=60",
        instructorImg:
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Jason Williams",
        category: "Science",
        title: "Data Science and Machine Learning with Python - Hands On!",
        duration: "08 hr 15 mins",
        lectures: 29,
        price: 385.0,
        originalPrice: 440.0,
        rating: 4.9,
    },
    {
        id: 2,
        thumbnail:
            "https://plus.unsplash.com/premium_photo-1663040543387-cb7c78c4f012?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        instructorImg:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Emily Carter",
        category: "Technology",
        title: "Full-Stack Web Development Bootcamp 2025",
        duration: "12 hr 30 mins",
        lectures: 45,
        price: 420.0,
        originalPrice: 500.0,
        rating: 4.8,
    },
    {
        id: 3,
        thumbnail:
            "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
        instructorImg:
            "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "David Johnson",
        category: "Business",
        title: "Digital Marketing Mastery: SEO, Ads & More",
        duration: "10 hr 20 mins",
        lectures: 36,
        price: 310.0,
        originalPrice: 400.0,
        rating: 4.7,
    },
    {
        id: 4,
        thumbnail:
            "https://images.unsplash.com/photo-1613909207039-6b173b755cc1?q=80&w=1247&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        instructorImg:
            "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Sophia Brown",
        category: "Design",
        title: "UI/UX Design for Beginners - From Zero to Hero",
        duration: "07 hr 45 mins",
        lectures: 25,
        price: 280.0,
        originalPrice: 350.0,
        rating: 4.6,
    },
    {
        id: 5,
        thumbnail: "https://plus.unsplash.com/premium_photo-1664476845274-27c2dabdd7f0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // New working thumbnail
        instructorImg: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Michael Smith",
        category: "Finance",
        title: "Stock Market & Investment Strategies",
        duration: "09 hr 10 mins",
        lectures: 30,
        price: 350.0,
        originalPrice: 410.0,
        rating: 4.8,
    },
    {
        id: 6,
        thumbnail:
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60",
        instructorImg:
            "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Ava Martinez",
        category: "Programming",
        title: "JavaScript Masterclass - From Basics to Advanced",
        duration: "11 hr 55 mins",
        lectures: 40,
        price: 399.0,
        originalPrice: 470.0,
        rating: 4.9,
    }
    ,
    {
        id: 7,
        thumbnail:
            "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60",
        instructorImg:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "James Anderson",
        category: "AI",
        title: "Artificial Intelligence & Deep Learning with TensorFlow",
        duration: "13 hr 00 mins",
        lectures: 50,
        price: 500.0,
        originalPrice: 600.0,
        rating: 5.0,
    },
    {
        id: 8,
        thumbnail:
            "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=60",
        instructorImg:
            "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=100&h=100&auto=format&fit=crop&q=60",
        instructor: "Olivia Garcia",
        category: "Health",
        title: "Fitness & Nutrition: Healthy Lifestyle Mastery",
        duration: "06 hr 20 mins",
        lectures: 18,
        price: 250.0,
        originalPrice: 300.0,
        rating: 4.5,
    },
];

export default courses;
