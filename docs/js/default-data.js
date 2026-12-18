// Fallback data so the portfolio also works when opened directly via file://
window.DEFAULT_PORTFOLIO_DATA = {
  profile: {
    name: "Sachin Sharma",
    initials: "SS",
    headline: "Founder, Studio Kotlin · B.Tech CSE · GIS Analyst · Application Developer",
    tagline: "Building practical geospatial tools, offline-first mobile applications, and automated operational workflows.",
    currentRole: "Management Trainee at OYU Green",
    location: "Bhopal, India · South Africa Project Operations",
    joiningDate: "13 October 2026",
    summary: "A multi-skilled technology professional pursuing a Bachelor of Technology in Computer Science Engineering while working as a Management Trainee at OYU Green. Experienced in GIS analysis, spatial data management, field operations coordination, team recruitment and training, application development, and dashboard creation. Passionate about identifying real-world operational bottlenecks and independently engineering practical software and hardware solutions.",
    email: "bystudiokotlin@gmail.com",
    phone: "",
    github: "https://github.com/by-sachin",
    linkedin: "https://www.linkedin.com/in/sachin-sharma-5a311a30b",
    instagram: "https://www.instagram.com/studiokotlin?hvrq=MTd6ZTJ3cG5zdjk0eQ%3D%3D",
    website: "https://by-sachin.github.io/kotlin-studio/",
    positioning: [
      "GIS & Technology Specialist",
      "Application Developer",
      "Technical Project Coordinator",
      "Emerging Technology Leader"
    ]
  },
  education: [
    {
      id: "edu-btech",
      degree: "Bachelor of Technology (B.Tech) – Computer Science Engineering",
      institution: "VNS Group, Bhopal",
      period: "Pursuing · Expected Completion: 2027",
      status: "Pursuing"
    },
    {
      id: "edu-diploma",
      degree: "Diploma – Electronics & Telecommunication Engineering",
      institution: "Sardar Vallabhbhai Polytechnic",
      period: "3 Years · Completed: 2024",
      status: "Completed"
    },
    {
      id: "edu-class10",
      degree: "Class 10 (Secondary Education)",
      institution: "Board Examination",
      period: "Completed: 2020",
      status: "Completed"
    }
  ],
  experience: [
    {
      id: "exp-oyu",
      company: "OYU Green",
      role: "Management Trainee",
      period: "13 October 2026 – Present",
      location: "Bhopal / South Africa Project Operations",
      overview: "Working across multiple technical and operational functions including GIS analysis, field team coordination, recruitment, training, reporting, and independent technology development.",
      pillars: [
        {
          title: "GIS Analysis & Spatial Data Management",
          items: [
            "Conduct household count analysis using geographical datasets",
            "Perform intersection count, buffer, clustering, and proximity analysis",
            "Conduct borehole and infrastructure mapping using QGIS",
            "Perform coordinate validation and spatial dataset preparation"
          ]
        },
        {
          title: "Field Operations & Team Coordination",
          items: [
            "Coordinate with field surveyors and assign daily field locations",
            "Coordinate Recce and Baseline survey activities",
            "Conduct daily team stand-up meetings and track productivity",
            "Coordinate with municipalities and local stakeholders"
          ]
        },
        {
          title: "Recruitment & Training",
          items: [
            "Participate in hiring and onboarding new field team members",
            "Train field members on Recce & Baseline survey processes",
            "Guide staff on mobile application usage and field data collection",
            "Resolve technical field app issues and prepare training reports"
          ]
        },
        {
          title: "Reporting & Project Management",
          items: [
            "Prepare daily and periodic operational & performance reports",
            "Track field activities and survey completion progress",
            "Coordinate across internal departments and operational follow-ups",
            "Support end-to-end project planning and execution"
          ]
        }
      ]
    }
  ],
  skills: [
    {
      category: "GIS & Geospatial",
      items: [
        "QGIS",
        "Spatial Analysis",
        "Household Count Analysis",
        "Intersection & Buffer Analysis",
        "Spatial Clustering",
        "Coordinate Reference Systems (CRS)",
        "Geospatial Data Management"
      ]
    },
    {
      category: "Development & Tech",
      items: [
        "Mobile Application Development",
        "Web Dashboard Development",
        "GPS Integration",
        "Offline Application Design",
        "Arduino",
        "GSM & GPS Modules",
        "Embedded Automation"
      ]
    },
    {
      category: "Data & Analysis",
      items: [
        "CSV Data Processing",
        "Data Validation",
        "Data Management",
        "Data Visualisation",
        "Operational Reporting",
        "Data Science Fundamentals"
      ]
    },
    {
      category: "Management & Operations",
      items: [
        "Team Coordination",
        "Recruitment & Onboarding",
        "Employee Training",
        "Daily Stand-up Meetings",
        "Field Operations Management",
        "Project Coordination",
        "Performance Monitoring"
      ]
    }
  ],
  projects: [
    {
      id: "proj-gps-cam",
      title: "OYU Green GPS Camera Application",
      category: "Mobile App",
      role: "Independent Application Developer",
      date: "2026",
      featured: true,
      summary: "A dedicated, ad-free offline GPS camera mobile application engineered for OYU Green field operations to capture geotagged survey photography with minimal storage footprint.",
      features: [
        "100% offline functionality for remote field survey zones",
        "Automatic real-time GPS coordinate capture and embedding",
        "Optimized image compression for reduced storage usage and fast sync",
        "Streamlined single-tap field photography workflow without ads"
      ],
      tags: ["Mobile App", "Offline-First", "GPS Integration", "Field Survey"],
      image: "",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "proj-household-dashboard",
      title: "Automated Household Counting Dashboard",
      category: "GIS & Web",
      role: "GIS Developer, Dashboard Designer & Project Developer",
      date: "2026",
      featured: true,
      summary: "A GIS-based web dashboard that automates household count estimation directly from CSV latitude/longitude coordinate files, eliminating repetitive manual GIS processing.",
      features: [
        "Upload CSV datasets containing latitude and longitude coordinates",
        "Automated geospatial processing and coordinate validation",
        "Instant household count estimates and spatial summaries",
        "Accelerates field survey analysis for operational decision-making"
      ],
      tags: ["GIS", "Web Dashboard", "CSV Processing", "Spatial Automation"],
      image: "",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "proj-women-safety",
      title: "Women Safety System",
      category: "Embedded / IoT",
      role: "Hardware Integration, Project Design & Development",
      date: "2024",
      featured: true,
      summary: "A compact hardware emergency device built with Arduino, GSM, and GPS modules that sends instant SOS alerts with live coordinates via a single-button trigger.",
      features: [
        "Compact, portable hardware enclosure for everyday carry",
        "Single-button emergency activation minimizing response steps",
        "Automated GSM SMS emergency notifications to predefined contacts",
        "Live GPS location coordinate sharing in real time"
      ],
      tags: ["Arduino", "GSM Module", "GPS Module", "Embedded Systems"],
      image: "",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "proj-home-automation",
      title: "Home Automation System",
      category: "Embedded / IoT",
      role: "Electronics & Automation Developer",
      date: "2024",
      featured: false,
      summary: "Academic engineering project focused on automated control of household electrical systems using embedded electronics and switching logic.",
      features: [
        "Automated appliance control architecture",
        "Built on electronics and embedded systems fundamentals",
        "Expandable design for sensor and wireless module integration"
      ],
      tags: ["Electronics", "Automation", "Embedded Systems"],
      image: "",
      liveUrl: "",
      repoUrl: ""
    }
  ],
  certificates: [
    {
      id: "cert-data-science",
      title: "Data Science Training",
      issuer: "RICR, Bhopal",
      date: "2025 · 1 Year Duration",
      credentialId: "",
      verifyUrl: "",
      description: "Comprehensive 1-year technical training covering data science fundamentals, data processing, analytical workflows, and practical data visualization.",
      image: ""
    },
    {
      id: "cert-cybersecurity",
      title: "Cybersecurity Training",
      issuer: "BECIL, Bhopal",
      date: "Technical Certification",
      credentialId: "",
      verifyUrl: "",
      description: "Hands-on training in cybersecurity fundamentals, system protection concepts, and foundational network & operational security practices.",
      image: ""
    },
    {
      id: "cert-microsoft",
      title: "Microsoft Training",
      issuer: "Youngshalla",
      date: "2024 · 1 Month Duration",
      credentialId: "",
      verifyUrl: "",
      description: "Focused 1-month technical training program covering Microsoft productivity, cloud/office tooling, and professional workflow practices.",
      image: ""
    }
  ],
  achievements: [
    {
      id: "ach-gps-app",
      title: "Built & Deployed Offline GPS Camera App for Field Operations",
      organization: "OYU Green",
      date: "2026",
      category: "Innovation",
      description: "Independently identified field photography bottlenecks and engineered a zero-ad, low-storage, offline GPS camera application that improved survey data collection efficiency."
    },
    {
      id: "ach-gis-dashboard",
      title: "Automated GIS Household Counting Workflow",
      organization: "OYU Green",
      date: "2026",
      category: "GIS & Automation",
      description: "Designed and developed a CSV-driven web dashboard that automated manual GIS household count analysis, drastically reducing spatial processing turnaround time."
    },
    {
      id: "ach-ops-leadership",
      title: "South Africa Project Operations & Field Team Onboarding",
      organization: "OYU Green",
      date: "2026",
      category: "Leadership",
      description: "Coordinated recruitment, technical training, daily stand-ups, and municipal stakeholder collaboration across Recce and Baseline field survey teams."
    }
  ],
  gallery: [
    {
      id: "gal-sample-1",
      title: "GIS Spatial Mapping & Field Operations",
      caption: "Geospatial dataset validation, borehole mapping, and household clustering workflows supporting field survey execution. Replace or add your own field & project photos from Admin Login.",
      category: "GIS & Fieldwork",
      date: "2026",
      location: "Bhopal / South Africa Operations",
      image: ""
    },
    {
      id: "gal-sample-2",
      title: "Embedded Hardware & Prototype Builds",
      caption: "Hands-on prototyping with Arduino, GPS, and GSM modules for real-world safety and automation solutions. Upload your hardware photos with captions anytime.",
      category: "Engineering",
      date: "2024",
      location: "Bhopal, India",
      image: ""
    }
  ],
  offlinePage: {
    primaryUrl: "https://by-sachin.github.io/SachinSharmaPortfolio/",
    healthCheckUrl: "https://by-sachin.github.io/SachinSharmaPortfolio/data/portfolio.json",
    fallbackUrl: "",
    checkIntervalSec: 10,
    autoRedirect: true,
    bgStyle: "mesh",
    bgColor: "#0b1120",
    bgSecondary: "#172554",
    cardBg: "#111827",
    textColor: "#f8fafc",
    mutedColor: "#94a3b8",
    accentColor: "#3b82f6",
    brandName: "Studio Kotlin",
    brandSub: "Sachin Sharma · Portfolio",
    badgeText: "WEBSITE TEMPORARILY UNAVAILABLE",
    logoDataUrl: "",
    logoShape: "rounded",
    logoSize: 52,
    heading: "We'll be right back online",
    description: "Sachin Sharma's portfolio is currently unreachable or your connection is offline. We are automatically checking server status and will return you the moment it is back.",
    retryLabel: "Try Reconnecting",
    statusNote: "Checking primary host availability",
    illustration: "origami-bird",
    customIllustrationUrl: "",
    animationStyle: "float",
    animationSpeed: "normal",
    fontPreset: "space-inter",
    customFontName: "",
    headingScale: "md",
    showContact: true,
    contactEmail: "bystudiokotlin@gmail.com",
    contactPhone: "",
    websiteUrl: "https://by-sachin.github.io/kotlin-studio/",
    githubUrl: "https://github.com/by-sachin",
    linkedinUrl: "https://www.linkedin.com/in/sachin-sharma-5a311a30b",
    instagramUrl: "https://www.instagram.com/studiokotlin?hvrq=MTd6ZTJ3cG5zdjk0eQ%3D%3D",
    customSocialLabel: "",
    customSocialUrl: ""
  }
};
