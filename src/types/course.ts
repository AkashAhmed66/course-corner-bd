export interface Instructor {
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Course {
    id: number;
    instructor_id: number;
    category_id: number;
    title: string;
    slug: string;
    description: string;
    what_you_will_learn: string;
    requirements: string;
    price: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    status: 'published' | 'draft' | 'archived' | 'pending' | 'rejected';
    thumbnail: string;
    preview_video: string;
    duration: number; // in minutes
    created_at: string;
    updated_at: string;
    instructor: Instructor;
    category: Category;
    average_rating?: string; // API seems to return string "3.6667"
    total_students?: number;
}

export interface Lesson {
    id: number;
    section_id: number;
    title: string;
    content: string;
    type: 'video' | 'article' | 'quiz';
    video_url: string | null;
    duration: number;
    order: number;
    is_preview: boolean;
    created_at: string;
    updated_at: string;
}

export interface Section {
    id: number;
    course_id: number;
    title: string;
    order: number;
    created_at: string;
    updated_at: string;
    lessons: Lesson[];
}

export interface Review {
    id: number;
    user_id: number;
    course_id: number;
    rating: number;
    comment: string;
    created_at: string;
    updated_at: string;
    user: {
        id: number;
        name: string;
        email: string;
        email_verified_at: string;
        created_at: string;
        updated_at: string;
    };
}

export interface QuizQuestion {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
}

export interface CourseDetail extends Course {
    sections: Section[];
    reviews: Review[];
}

export interface CourseListResponse {
    current_page: number;
    data: Course[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}
// Add this at the end of the file
export interface Enrollment {
    id: number;
    user_id: number;
    course_id: number;
    enrolled_at: string;
    completed_at: string | null;
    progress: number;
    created_at: string;
    updated_at: string;
    course?: Course; // Nested course data returned by /my-enrollments
}
