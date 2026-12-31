const PROJECTS = [
  {
    "id": "pulse",
    "title": "PULSE — Pool Underwater Life Saving Surveillance Equipment",
    "category": "hardware",
    "short": "A system that detects swimmers in distress and triggers a motorized rescue mechanism and an audible alarm.",
    "features": [
      "Detect swimmers in distress using YOLOv3 trained on a custom dataset",
      "Send detection events to an ESP32 microcontroller",
      "Use a geared motor and actuator to lift the swimmer to the surface",
      "Trigger an audible alarm alongside the rescue mechanism"
    ],
    "tech": [
      "Python",
      "CNN",
      "YOLOv3",
      "ESP32",
      "Geared motors"
    ],
    "recognition": [
      "KTU CERD Award winner",
      "KSummit finalist",
      "Srishti national level hackathon finalist",
      "Presented at National Student Energy Summit (NSES 2024)",
      "Published in IEEE Xplore, ICSCC 2025 · November 2025 · DOI 10.1109/ICSCC66177.2025.11233604"
    ],
    "notes": "Designed for low-latency inference and on-board actuation in pool conditions.",
    "link": "https://ieeexplore.ieee.org/document/11233604"
  },
  {
    "id": "neural",
    "title": "Neural-PID — Adaptive Terrain Velocity Control",
    "category": "hardware",
    "short": "A vehicle controller that learns how much throttle and braking it takes to hold a steady speed over uneven ground.",
    "features": [
      "Run a neural network and a PID loop on an STM32F446RE",
      "Detect load changes from rough roads and slopes in real time",
      "Use online learning to tune the proportional, integral and derivative gains (Kp, Ki, Kd) without manual calibration",
      "Regulate speed through the throttle and brake actuators of an internal combustion vehicle"
    ],
    "tech": [
      "Embedded C",
      "STM32",
      "Neural networks",
      "PID control",
      "Actuators",
      "HAL"
    ]
  },
  {
    "id": "ground",
    "title": "GroundReality — AI-Powered Geospatial Analytics",
    "category": "software",
    "short": "An interactive map for real estate teams to explore a site, compare foot traffic and ask questions about the area.",
    "features": [
      "Search and geocode locations with custom Google Maps layers",
      "Process GeoTIFF and Shapefile data with GeoPandas and Shapely",
      "Visualize weekly foot traffic, peak hours and demographics with BestTime",
      "Query spatial data with Gemini",
      "Run background jobs with Celery and Redis in private, role-based workspaces",
      "Deploy containers on Railway with PostgreSQL and automated caching"
    ],
    "tech": [
      "Python",
      "Flask",
      "JavaScript",
      "Google Maps API",
      "GeoPandas",
      "Shapely",
      "Gemini",
      "Redis",
      "Celery",
      "PostgreSQL",
      "Railway",
      "Docker",
      "BestTime API"
    ]
  },
  {
    "id": "agent",
    "title": "AI Agent — Autonomous Coding Assistant",
    "category": "software",
    "short": "A local development environment with an AI pair programmer that plans, edits and debugs across a repository.",
    "features": [
      "Coordinate multi-step coding tasks with LangChain and LangGraph",
      "Stream Gemini responses and sync file changes with Watchdog and server-sent events",
      "Review live diffs with syntax highlighting in Monaco and commit multi-file changes together using Atomic Edit"
    ],
    "tech": [
      "Python",
      "Flask",
      "LangChain",
      "LangGraph",
      "Gemini 3 Pro",
      "JavaScript",
      "Monaco Editor",
      "HTML",
      "CSS",
      "Watchdog",
      "Server-sent events"
    ]
  },
  {
    "id": "home_security",
    "title": "Home Security — Motion Detection & Remote Monitoring",
    "category": "hardware",
    "short": "A motion-triggered ESP32 camera that sends email alerts and streams footage to a web dashboard.",
    "features": [
      "Detect movement with a PIR sensor and capture images using an OV2640 camera",
      "View live video and receive remote access alerts",
      "Log security events in MySQL"
    ],
    "tech": [
      "ESP32",
      "PIR",
      "OV2640",
      "Python",
      "Flask",
      "MySQL",
      "HTML",
      "CSS",
      "JavaScript",
      "SMTP"
    ]
  },
  {
    "id": "nobexe",
    "title": "Project Management Software — Nobexe Interiors Pvt Ltd",
    "category": "software",
    "short": "A shared workspace for an interior design team to schedule work, track purchases and check project profitability.",
    "features": [
      "Multi-user role-based access control with granular permissions",
      "Project lifecycle management with customizable phases and status tracking",
      "Task management with subtasks, file attachments, and audio messaging",
      "Vendor management with purchase and payment tracking",
      "Financial management including expense tracking, income recording, and profit calculation",
      "Incentive management system with automated calculations and withdrawal tracking",
      "Google Calendar integration for task scheduling",
      "Real-time activity tracking and notifications",
      "Comprehensive reporting with PDF and Excel exports"
    ],
    "tech": [
      "Python",
      "Flask",
      "HTML",
      "CSS",
      "JavaScript",
      "Jinja",
      "Google APIs",
      "MySQL",
      "Hosting"
    ],
    "recognition": [
      "Project accepted by Nobexe Interiors"
    ],
    "notes": "Built as a production-ready system for the client with secure authentication and reports."
  },
  {
    "id": "mmkakrecha",
    "title": "Project Management Software — M M KAKRECHA Pvt Ltd",
    "category": "software",
    "short": "Full-featured construction management web application with location-based attendance and inventory.",
    "features": [
      "Multi-role project and user management (admins, supervisors, laborers)",
      "Location-based attendance with photo, geotag, and salary adjustments",
      "Project-wise inventory control with real-time tracking and material requests",
      "Task assignment with status tracking and project linkage",
      "Detailed expense logging with category-wise summaries",
      "Centralized photo uploads and PDF report generation",
      "In-app messaging for seamless team communication",
      "Role-based dashboards for each user type and mobile-responsive UI"
    ],
    "tech": [
      "Python",
      "Flask",
      "SQLAlchemy",
      "Bootstrap",
      "HTML",
      "CSS",
      "JavaScript",
      "MySQL",
      "Hosting",
      "Jinja",
      "Google APIs"
    ],
    "recognition": [
      "Project accepted by M M KAKRECHA Pvt Ltd"
    ],
    "notes": "Supervisors can manage site attendance, task assignments and inventory from a mobile dashboard."
  },
  {
    "id": "autoquot",
    "title": "AutoQuot — Inventory & Quotation Management",
    "category": "software",
    "short": "Inventory, automated quotation generation, CRM & QR codes for Nobexe Interiors.",
    "features": [
      "Advanced inventory management with real-time stock tracking and QR code generation",
      "Automated quotation generation and management",
      "CRM with customer transaction history and reporting",
      "Vendor management with purchase tracking and insights",
      "Google Sheets and Drive integration for seamless data handling",
      "Bulk product management via CSV import",
      "Delivery and staff management modules",
      "Secure authentication with role-based access control",
      "Use the same web interface on desktop and mobile"
    ],
    "tech": [
      "Python",
      "Flask",
      "HTML",
      "CSS",
      "JavaScript",
      "Jinja",
      "Google APIs",
      "MySQL",
      "Hosting"
    ],
    "recognition": [
      "Accepted by Nobexe Interiors"
    ],
    "notes": "Built for the inventory and quotation workflow at Nobexe Interiors."
  },
  {
    "id": "site_migration",
    "title": "Site Migration & Product Data Automation",
    "category": "software",
    "short": "A Python data pipeline that moves product listings from Stacknack through Google Sheets into the Grailed catalog.",
    "features": [
      "Fetch about 500 products a day using GraphQL filters and update Google Sheets for Grailed",
      "Site migration planning and execution",
      "Content migration and URL mapping",
      "Downtime minimization and post-migration QA"
    ],
    "tech": [
      "Python",
      "GraphQL",
      "Google Sheets API",
      "JSON",
      "HTML",
      "CSS",
      "JavaScript",
      "Hosting"
    ],
    "recognition": [
      "Verified for Grailed under John Mathew, Principal Consultant at Arambankudyil Consultancy"
    ],
    "notes": "Performed migrations for client websites during hosting/platform changes."
  },
  {
    "id": "lbtms",
    "title": "LBTMS — Battery Thermal Runaway System",
    "category": "hardware",
    "short": "A standalone system for monitoring EV battery faults and isolating the pack.",
    "features": [
      "Monitor cell data for signs of overheating, thermal runaway and short circuits",
      "Inspect live battery readings and compare fault logs in a web dashboard",
      "Isolate the battery automatically or manually during charging and discharging"
    ],
    "tech": [
      "Python",
      "Flask",
      "MySQL",
      "ESP32",
      "C",
      "HTML",
      "CSS",
      "JavaScript",
      "Wix dev tools",
      "CORS",
      "Hosting"
    ],
    "recognition": [
      "KREEPA GREEN POWER EXPO 23 finalist",
      "O/E/N Technology Innovation Award 2023"
    ],
    "notes": "Built as a protective and diagnostic layer to prevent catastrophic battery faults."
  },
  {
    "id": "paras",
    "title": "PARAS — Precision Agriculture System",
    "category": "hardware",
    "short": "A sensor-equipped growing container that adjusts conditions for plants and helps farmers identify pests.",
    "features": [
      "Use an AI model to identify pests in both early and mature stages",
      "Multiple sensors for efficient data collection and decision making",
      "Smart container providing ambient conditions for optimal growth",
      "Central platform for data viewing and farmer support"
    ],
    "tech": [
      "Python",
      "Flask",
      "MySQL",
      "ESP32",
      "C",
      "HTML",
      "CSS",
      "JavaScript",
      "Wix dev tools",
      "CORS"
    ],
    "recognition": [
      "Kerala Government Startup Hackathon finalist"
    ],
    "notes": "Built for field-level automation and cloud-backed monitoring."
  },
  {
    "id": "social",
    "title": "SOCIAL — Student Open Collaboration for Innovative Applications",
    "category": "software",
    "short": "A nonprofit community where student founders can test ideas for social impact startups.",
    "features": [
      "Community platform for social impact entrepreneurs to share and validate ideas",
      "Two national bootcamps, international sessions and national hackathons",
      "Funding and training for startups, including sessions with 180 Degree Consultancy",
      "Weekly newsletter with 1000+ subscribers"
    ],
    "tech": [
      "HTML",
      "CSS",
      "Web hosting",
      "GitHub"
    ],
    "recognition": [
      "Official selection for Millennium Fellowship program 2022 and 2023 by United Nations"
    ],
    "notes": "Co-founded and ran growth & operations."
  },
  {
    "id": "alps",
    "title": "ALPS — Advanced Liquid Purification System",
    "category": "hardware",
    "short": "An open-source modular water purifier that adapts to local water conditions.",
    "features": [
      "Select natural filtration materials based on local impurities",
      "Combine algae and UV treatment in modular stages",
      "Fabricate the parts using 3D printing and CNC machining"
    ],
    "tech": [
      "UV",
      "Algae filtration",
      "3D printing",
      "CNC"
    ],
    "recognition": [
      "Presented at the STEAG Centre for Smart City Technologies capacity building program"
    ],
    "notes": ""
  },
  {
    "id": "virgin_hyperloop",
    "title": "Virgin Hyperloop — Passenger Flow System",
    "category": "software",
    "short": "A website to plan passenger flow and pod assignments for a proposed Mumbai station.",
    "features": [
      "Passenger flow modelling and station planning for Mumbai station",
      "Website that supports pod planning and passenger assignment",
      "Integration of planning algorithms and UI for visualization"
    ],
    "tech": [
      "Python",
      "Flask",
      "MySQL",
      "Wix dev tools",
      "JavaScript",
      "Machine Learning"
    ],
    "recognition": [
      "Runner-up HyperOps (Techfest, IIT Bombay)"
    ],
    "notes": "Built for the HyperOps competition at IIT Bombay."
  },
  {
    "id": "incors",
    "title": "Incors.Inc — Lost & Found Platform",
    "category": "software",
    "short": "A searchable lost and found platform with filters for item type, location and identity.",
    "features": [
      "Post found items and search for lost items across categories",
      "Location filtering and searchable fields (Aadhaar section support)",
      "Access lost and found listings from the app or through an API"
    ],
    "tech": [
      "Python",
      "Flask",
      "Wix",
      "MySQL",
      "PythonAnywhere"
    ],
    "recognition": [
      "Dothack '23 national-level hackathon finalist"
    ],
    "notes": "Designed for fast lookup and location-based filtering."
  },
  {
    "id": "my_piggybank",
    "title": "My Piggybank — UPI Savings Tracker",
    "category": "software",
    "short": "UPI savings tracker with goals, reminders and visual charts.",
    "features": [
      "Add primary/secondary needs and set savings goals",
      "Visual charts and graphs for progress and projections",
      "Dreams feature to calculate required periodic savings to meet goals"
    ],
    "tech": [
      "Flask",
      "HTML",
      "CSS",
      "JS",
      "Jinja",
      "MySQL",
      "PWA",
      "Hosting"
    ],
    "recognition": [],
    "notes": "Designed as a lightweight PWA for personal finance."
  },
  {
    "id": "luxurlive_squadins",
    "title": "Website Dev — LUXURLIVE & SQUADINS",
    "category": "software",
    "short": "Static websites developed and hosted for LUXURLIVE (premium products) and SQUADINS (Saudi construction).",
    "features": [
      "Design and hosting of static marketing websites",
      "SEO-friendly markup and responsive layout"
    ],
    "tech": [
      "HTML",
      "CSS",
      "JavaScript",
      "Hosting"
    ],
    "recognition": [],
    "notes": "Client-facing static sites for product showcase."
  },
  {
    "id": "wads",
    "title": "WADS — Wild Animal Detection System",
    "category": "hardware",
    "short": "Animal detection program for day/night with IR, alerting & ultrasonic deterrent.",
    "features": [
      "Detect wild animals day and night using IR and ML pipelines",
      "Send alerts to authorities with geolocation",
      "Ultrasonic deterrent and quick safety measures"
    ],
    "tech": [
      "ESP32",
      "C",
      "Pictoblocks",
      "Teachable Machine"
    ],
    "recognition": [
      "Dothack '22 national-level hackathon finalist"
    ],
    "notes": "Designed for coverage of frequent-attack areas like Wayanad, Thekkady, Munnar."
  },
  {
    "id": "autocart",
    "title": "Autocart — Robotic Shopping Cart",
    "category": "hardware",
    "short": "Robotic cart that self-navigates aisles and collects items from a shopping list using image processing.",
    "features": [
      "Mobile app to input shopping list and send to robotic cart",
      "Image processing for item detection",
      "Self-navigation along predefined paths, item pickup and collection",
      "Integration with Raspberry Pi, sensors and robotic arm"
    ],
    "tech": [
      "Arduino",
      "Adafruit Motor Shield",
      "C",
      "Python",
      "Raspberry Pi",
      "Image processing",
      "3D printing",
      "CNC",
      "Flask",
      "MySQL",
      "HTML",
      "CSS",
      "JavaScript",
      "Hosting",
      "Sensor integration"
    ],
    "recognition": [],
    "notes": "Full-stack robotic system combining perception and actuation for retail."
  },
  {
    "id": "sleep_detection",
    "title": "Automatic Sleep Detection System",
    "category": "hardware",
    "short": "Drowsiness and sleep detection with alerts for vehicles and safety systems.",
    "features": [
      "Detect sleep/drowsiness and trigger sound alerts",
      "In-vehicle feedback (alarm / small shock options) to wake driver",
      "Implemented with Teachable Machine inputs and microcontroller integration"
    ],
    "tech": [
      "C",
      "Teachable Machine",
      "Pictoblocks",
      "Arduino",
      "p5.js",
      "JavaScript"
    ],
    "recognition": [],
    "notes": "Focused on fast detection and low-latency alerts."
  },
  {
    "id": "food_and_feed",
    "title": "Food & Feed — Food Distribution & Monitoring",
    "category": "hardware",
    "short": "Food distribution app & smart containers to minimize waste with real-time monitoring and shelf-life prediction.",
    "features": [
      "Real-time quantity and quality monitoring with sensor integration",
      "Shelf-life prediction using temperature, humidity and distance data",
      "Continuous data capture from smart containers and dashboard visualizations",
      "Backend API (Python/Flask) with CORS support and hosted on PythonAnywhere",
      "Visualize container data from MySQL in a Wix interface with an embedded project demo"
    ],
    "tech": [
      "Python",
      "Flask",
      "MySQL",
      "Wix dev tools",
      "TinyML",
      "Sensor integration",
      "Hosting",
      "C",
      "PythonAnywhere"
    ],
    "recognition": [],
    "notes": "Built to reduce food waste in households and industry."
  }
]
