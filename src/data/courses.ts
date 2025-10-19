export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
}

export interface CoursePart {
  id: string;
  title: string;
  duration: string;
  content: string;
  videoUrl?: string;
  imageUrl?: string;
  hasQuiz: boolean;
  quiz?: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  instructor: string;
  duration: string;
  description: string;
  summary: string;
  imageUrl: string;
  rating: number;
  studentsEnrolled: number;
  parts: CoursePart[];
}

export const categories = [
  'All Categories',
  'Web Development',
  'Data Science',
  'Business',
  'Design',
  'Marketing',
  'Photography',
];

export const courses: Course[] = [
  {
    id: 'WD101',
    title: 'Complete Web Development Bootcamp',
    category: 'Web Development',
    instructor: 'Sarah Johnson',
    duration: '12 hours',
    description: 'Master modern web development from scratch. Learn HTML, CSS, JavaScript, React, and Node.js through hands-on projects.',
    summary: 'This comprehensive course covers everything you need to become a professional web developer. Start with the fundamentals and progress to advanced topics including responsive design, modern frameworks, and full-stack development.',
    imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop',
    rating: 4.8,
    studentsEnrolled: 12450,
    parts: [
      {
        id: 'WD101-1',
        title: 'Introduction to HTML & CSS',
        duration: '2 hours',
        content: 'Learn the building blocks of web development. Understand HTML structure, semantic elements, and CSS styling fundamentals including layouts, flexbox, and grid.',
        imageUrl: 'https://images.unsplash.com/photo-1523437113738-bbd3cc89fb19?w=600&h=300&fit=crop',
        hasQuiz: true,
        quiz: [
          {
            id: 'WD101-1-Q1',
            question: 'What does HTML stand for?',
            options: [
              'Hyper Text Markup Language',
              'High Tech Modern Language',
              'Home Tool Markup Language',
              'Hyperlinks and Text Markup Language'
            ],
            correctAnswer: 0
          },
          {
            id: 'WD101-1-Q2',
            question: 'Which CSS property is used to change the text color?',
            options: ['font-color', 'text-color', 'color', 'foreground-color'],
            correctAnswer: 2
          },
          {
            id: 'WD101-1-Q3',
            question: 'What is the correct HTML element for inserting a line break?',
            options: ['<break>', '<lb>', '<br>', '<newline>'],
            correctAnswer: 2
          }
        ]
      },
      {
        id: 'WD101-2',
        title: 'JavaScript Fundamentals',
        duration: '3 hours',
        content: 'Deep dive into JavaScript programming. Master variables, functions, arrays, objects, DOM manipulation, and event handling.',
        hasQuiz: true,
        quiz: [
          {
            id: 'WD101-2-Q1',
            question: 'Which keyword is used to declare a variable in JavaScript?',
            options: ['var', 'let', 'const', 'All of the above'],
            correctAnswer: 3
          },
          {
            id: 'WD101-2-Q2',
            question: 'What will console.log(typeof []) output?',
            options: ['array', 'object', 'list', 'undefined'],
            correctAnswer: 1
          },
          {
            id: 'WD101-2-Q3',
            question: 'Which method is used to add an element to the end of an array?',
            options: ['push()', 'pop()', 'shift()', 'unshift()'],
            correctAnswer: 0
          }
        ]
      },
      {
        id: 'WD101-3',
        title: 'React & Modern Frameworks',
        duration: '4 hours',
        content: 'Build dynamic user interfaces with React. Learn components, hooks, state management, and routing.',
        hasQuiz: true,
        quiz: [
          {
            id: 'WD101-3-Q1',
            question: 'What is a React Hook?',
            options: [
              'A function that lets you use state and other React features',
              'A method to style components',
              'A routing mechanism',
              'A database connector'
            ],
            correctAnswer: 0
          },
          {
            id: 'WD101-3-Q2',
            question: 'Which hook is used for side effects in React?',
            options: ['useState', 'useEffect', 'useContext', 'useReducer'],
            correctAnswer: 1
          }
        ]
      },
      {
        id: 'WD101-4',
        title: 'Backend Development with Node.js',
        duration: '3 hours',
        content: 'Create robust backend applications. Learn Node.js, Express, REST APIs, and database integration.',
        hasQuiz: true,
        quiz: [
          {
            id: 'WD101-4-Q1',
            question: 'What is Node.js?',
            options: [
              'A JavaScript runtime built on Chrome\'s V8 engine',
              'A frontend framework',
              'A database',
              'A CSS preprocessor'
            ],
            correctAnswer: 0
          },
          {
            id: 'WD101-4-Q2',
            question: 'Which HTTP method is used to create a new resource?',
            options: ['GET', 'POST', 'PUT', 'DELETE'],
            correctAnswer: 1
          }
        ]
      },
    ],
  },
  {
    id: 'DS201',
    title: 'Data Science with Python',
    category: 'Data Science',
    instructor: 'Dr. Michael Chen',
    duration: '15 hours',
    description: 'Learn data analysis, visualization, and machine learning using Python. Work with real-world datasets and build predictive models.',
    summary: 'Dive into the world of data science with Python. This course covers data manipulation with Pandas, visualization with Matplotlib and Seaborn, statistical analysis, and machine learning with Scikit-learn.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
    rating: 4.9,
    studentsEnrolled: 8920,
    parts: [
      {
        id: 'DS201-1',
        title: 'Python for Data Analysis',
        duration: '4 hours',
        content: 'Master Python fundamentals and NumPy for numerical computing. Learn to manipulate and analyze data efficiently.',
        hasQuiz: true,
      },
      {
        id: 'DS201-2',
        title: 'Data Visualization',
        duration: '3 hours',
        content: 'Create compelling visualizations with Matplotlib, Seaborn, and Plotly. Tell stories with data.',
        hasQuiz: true,
      },
      {
        id: 'DS201-3',
        title: 'Machine Learning Basics',
        duration: '5 hours',
        content: 'Introduction to machine learning algorithms, model training, evaluation, and deployment.',
        hasQuiz: true,
      },
      {
        id: 'DS201-4',
        title: 'Real-World Projects',
        duration: '3 hours',
        content: 'Apply your skills to real datasets. Build end-to-end data science projects.',
        hasQuiz: true,
      },
    ],
  },
  {
    id: 'BUS301',
    title: 'Digital Marketing Masterclass',
    category: 'Marketing',
    instructor: 'Emma Wilson',
    duration: '10 hours',
    description: 'Master digital marketing strategies including SEO, social media marketing, content marketing, and email campaigns.',
    summary: 'Learn how to create effective digital marketing campaigns that drive results. This course covers all major digital marketing channels and strategies used by successful businesses.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
    rating: 4.7,
    studentsEnrolled: 15600,
    parts: [
      {
        id: 'BUS301-1',
        title: 'Digital Marketing Fundamentals',
        duration: '2 hours',
        content: 'Understand the digital marketing landscape, customer journey, and marketing funnels.',
        hasQuiz: true,
      },
      {
        id: 'BUS301-2',
        title: 'SEO & Content Marketing',
        duration: '3 hours',
        content: 'Learn search engine optimization techniques and content marketing strategies.',
        hasQuiz: true,
      },
      {
        id: 'BUS301-3',
        title: 'Social Media Marketing',
        duration: '3 hours',
        content: 'Master social media platforms, content creation, and community management.',
        hasQuiz: true,
      },
      {
        id: 'BUS301-4',
        title: 'Analytics & Optimization',
        duration: '2 hours',
        content: 'Track campaign performance, analyze data, and optimize marketing efforts.',
        hasQuiz: true,
      },
    ],
  },
  {
    id: 'DES401',
    title: 'UI/UX Design Principles',
    category: 'Design',
    instructor: 'Alex Turner',
    duration: '8 hours',
    description: 'Learn user interface and user experience design principles. Create beautiful, functional, and user-centered designs.',
    summary: 'This course teaches you the fundamentals of UI/UX design, including design thinking, wireframing, prototyping, and user testing. Learn industry-standard tools like Figma.',
    imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
    rating: 4.8,
    studentsEnrolled: 9870,
    parts: [
      {
        id: 'DES401-1',
        title: 'Design Thinking Process',
        duration: '2 hours',
        content: 'Learn the design thinking methodology and how to approach design problems.',
        hasQuiz: true,
      },
      {
        id: 'DES401-2',
        title: 'Wireframing & Prototyping',
        duration: '2 hours',
        content: 'Create wireframes and interactive prototypes using Figma.',
        hasQuiz: true,
      },
      {
        id: 'DES401-3',
        title: 'Visual Design Principles',
        duration: '2 hours',
        content: 'Master color theory, typography, layout, and visual hierarchy.',
        hasQuiz: true,
      },
      {
        id: 'DES401-4',
        title: 'User Research & Testing',
        duration: '2 hours',
        content: 'Conduct user research, usability testing, and iterate on designs.',
        hasQuiz: true,
      },
    ],
  },
  {
    id: 'BUS501',
    title: 'Business Strategy & Management',
    category: 'Business',
    instructor: 'David Martinez',
    duration: '14 hours',
    description: 'Learn strategic thinking, business planning, and management skills essential for leading successful organizations.',
    summary: 'Develop strategic business acumen through case studies and real-world examples. Learn how to analyze markets, develop strategies, and lead teams effectively.',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
    rating: 4.6,
    studentsEnrolled: 11200,
    parts: [
      {
        id: 'BUS501-1',
        title: 'Strategic Planning',
        duration: '4 hours',
        content: 'Learn to develop and implement effective business strategies.',
        hasQuiz: true,
      },
      {
        id: 'BUS501-2',
        title: 'Financial Management',
        duration: '3 hours',
        content: 'Understand financial statements, budgeting, and financial decision-making.',
        hasQuiz: true,
      },
      {
        id: 'BUS501-3',
        title: 'Leadership & Team Management',
        duration: '4 hours',
        content: 'Develop leadership skills and learn to build and manage effective teams.',
        hasQuiz: true,
      },
      {
        id: 'BUS501-4',
        title: 'Operations & Growth',
        duration: '3 hours',
        content: 'Optimize operations and scale your business for sustainable growth.',
        hasQuiz: true,
      },
    ],
  },
  {
    id: 'PHO601',
    title: 'Professional Photography Course',
    category: 'Photography',
    instructor: 'Lisa Anderson',
    duration: '11 hours',
    description: 'Master photography from basics to advanced techniques. Learn composition, lighting, editing, and professional workflows.',
    summary: 'Transform your photography skills with this comprehensive course. Learn camera settings, composition rules, lighting techniques, and post-processing in Adobe Lightroom and Photoshop.',
    imageUrl: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&h=400&fit=crop',
    rating: 4.9,
    studentsEnrolled: 7650,
    parts: [
      {
        id: 'PHO601-1',
        title: 'Camera Fundamentals',
        duration: '3 hours',
        content: 'Master exposure triangle, camera modes, and essential settings.',
        hasQuiz: true,
      },
      {
        id: 'PHO601-2',
        title: 'Composition & Lighting',
        duration: '3 hours',
        content: 'Learn composition rules, lighting techniques, and creative approaches.',
        hasQuiz: true,
      },
      {
        id: 'PHO601-3',
        title: 'Post-Processing',
        duration: '3 hours',
        content: 'Edit photos professionally using Lightroom and Photoshop.',
        hasQuiz: true,
      },
      {
        id: 'PHO601-4',
        title: 'Building Your Portfolio',
        duration: '2 hours',
        content: 'Create a professional portfolio and market your photography services.',
        hasQuiz: true,
      },
    ],
  },
];
