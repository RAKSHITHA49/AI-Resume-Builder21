import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

export interface PersonalInfo {
  name: string
  email: string
  phone: string
  location: string
}

export interface EducationEntry {
  id: string
  degree: string
  school: string
  dates: string
}

export interface ExperienceEntry {
  id: string
  title: string
  company: string
  dates: string
  description: string
}

export interface ProjectEntry {
  id: string
  name: string
  description: string
  techStack: string[]
  liveUrl?: string
  githubUrl?: string
  link?: string
}

export interface SkillsCategories {
  technical: string[]
  soft: string[]
  tools: string[]
}

export interface Links {
  github: string
  linkedin: string
}

export interface ResumeData {
  personal: PersonalInfo
  summary: string
  education: EducationEntry[]
  experience: ExperienceEntry[]
  projects: ProjectEntry[]
  skills: SkillsCategories
  links: Links
}

const initialPersonal: PersonalInfo = {
  name: '',
  email: '',
  phone: '',
  location: '',
}

const initialLinks: Links = {
  github: '',
  linkedin: '',
}

const sampleData: ResumeData = {
  personal: {
    name: 'Jane Smith',
    email: 'jane.smith@email.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
  },
  summary: 'Experienced software engineer with 5+ years building scalable web applications. Passionate about clean code and user-centered design.',
  education: [
    { id: 'e1', degree: 'B.S. Computer Science', school: 'Stanford University', dates: '2015 - 2019' },
  ],
  experience: [
    {
      id: 'x1',
      title: 'Senior Engineer',
      company: 'Tech Corp',
      dates: '2021 - Present',
      description: 'Lead development of customer-facing products. Mentor junior developers.',
    },
    {
      id: 'x2',
      title: 'Software Engineer',
      company: 'Startup Inc',
      dates: '2019 - 2021',
      description: 'Built and shipped MVP features. Collaborated with design and product teams.',
    },
  ],
  projects: [
    {
      id: 'p1',
      name: 'Open Source Dashboard',
      description: 'Contributor to analytics dashboard used by 10k+ developers.',
      techStack: ['React', 'Node.js'],
      githubUrl: 'github.com/jane/dashboard',
    },
  ],
  skills: {
    technical: ['JavaScript', 'React', 'TypeScript', 'Node.js', 'Python'],
    soft: [],
    tools: [],
  },
  links: { github: 'github.com/janesmith', linkedin: 'linkedin.com/in/janesmith' },
}

interface ResumeContextType extends ResumeData {
  setPersonal: (p: Partial<PersonalInfo>) => void
  setSummary: (s: string) => void
  setEducation: (e: EducationEntry[]) => void
  addEducation: () => void
  removeEducation: (id: string) => void
  updateEducation: (id: string, u: Partial<EducationEntry>) => void
  setExperience: (e: ExperienceEntry[]) => void
  addExperience: () => void
  removeExperience: (id: string) => void
  updateExperience: (id: string, u: Partial<ExperienceEntry>) => void
  setProjects: (p: ProjectEntry[]) => void
  addProject: () => void
  removeProject: (id: string) => void
  updateProject: (id: string, u: Partial<ProjectEntry>) => void
  setSkills: (s: SkillsCategories) => void
  addSkill: (category: keyof SkillsCategories, skill: string) => void
  removeSkill: (category: keyof SkillsCategories, skill: string) => void
  addSuggestedSkills: () => void
  setLinks: (l: Partial<Links>) => void
  loadSampleData: () => void
}

const STORAGE_KEY = 'resumeBuilderData'

function uid() {
  return 'id_' + Math.random().toString(36).slice(2, 9)
}

function migrateSkills(skills: unknown): SkillsCategories {
  if (skills && typeof skills === 'object' && 'technical' in skills && Array.isArray((skills as SkillsCategories).technical)) {
    return skills as SkillsCategories
  }
  if (typeof skills === 'string') {
    const items = skills.split(',').map((s) => s.trim()).filter(Boolean)
    return { technical: items, soft: [], tools: [] }
  }
  return { technical: [], soft: [], tools: [] }
}

function migrateProject(p: unknown): ProjectEntry {
  const x = p as Record<string, unknown>
  if (!x || typeof x !== 'object') return { id: uid(), name: '', description: '', techStack: [] }
  const techStack = Array.isArray(x.techStack) ? x.techStack.filter((s): s is string => typeof s === 'string') : []
  const link = typeof x.link === 'string' ? x.link : ''
  return {
    id: String(x.id ?? uid()),
    name: String(x.name ?? ''),
    description: String(x.description ?? ''),
    techStack,
    liveUrl: typeof x.liveUrl === 'string' ? x.liveUrl : undefined,
    githubUrl: typeof x.githubUrl === 'string' ? x.githubUrl : link || undefined,
    link: link || undefined,
  }
}

function loadFromStorage(): ResumeData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return null
    const projects = Array.isArray(parsed.projects) ? parsed.projects.map(migrateProject) : []
    return {
      personal: { ...initialPersonal, ...(parsed.personal as object) },
      summary: String(parsed.summary ?? ''),
      education: Array.isArray(parsed.education) ? parsed.education : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      projects,
      skills: migrateSkills(parsed.skills),
      links: { ...initialLinks, ...(parsed.links as object) },
    }
  } catch {
    return null
  }
}

function saveToStorage(data: ResumeData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (_) {}
}

const initialData: ResumeData = {
  personal: { ...initialPersonal },
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: { technical: [], soft: [], tools: [] },
  links: { ...initialLinks },
}

const ResumeContext = createContext<ResumeContextType | null>(null)

export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ResumeData>(() => loadFromStorage() ?? initialData)

  useEffect(() => {
    saveToStorage(data)
  }, [data])

  const setPersonal = useCallback((p: Partial<PersonalInfo>) => {
    setData((d) => ({ ...d, personal: { ...d.personal, ...p } }))
  }, [])

  const setSummary = useCallback((s: string) => {
    setData((d) => ({ ...d, summary: s }))
  }, [])

  const setEducation = useCallback((e: EducationEntry[]) => {
    setData((d) => ({ ...d, education: e }))
  }, [])

  const addEducation = useCallback(() => {
    setData((d) => ({
      ...d,
      education: [...d.education, { id: uid(), degree: '', school: '', dates: '' }],
    }))
  }, [])

  const removeEducation = useCallback((id: string) => {
    setData((d) => ({ ...d, education: d.education.filter((x) => x.id !== id) }))
  }, [])

  const updateEducation = useCallback((id: string, u: Partial<EducationEntry>) => {
    setData((d) => ({
      ...d,
      education: d.education.map((x) => (x.id === id ? { ...x, ...u } : x)),
    }))
  }, [])

  const setExperience = useCallback((e: ExperienceEntry[]) => {
    setData((d) => ({ ...d, experience: e }))
  }, [])

  const addExperience = useCallback(() => {
    setData((d) => ({
      ...d,
      experience: [...d.experience, { id: uid(), title: '', company: '', dates: '', description: '' }],
    }))
  }, [])

  const removeExperience = useCallback((id: string) => {
    setData((d) => ({ ...d, experience: d.experience.filter((x) => x.id !== id) }))
  }, [])

  const updateExperience = useCallback((id: string, u: Partial<ExperienceEntry>) => {
    setData((d) => ({
      ...d,
      experience: d.experience.map((x) => (x.id === id ? { ...x, ...u } : x)),
    }))
  }, [])

  const setProjects = useCallback((p: ProjectEntry[]) => {
    setData((d) => ({ ...d, projects: p }))
  }, [])

  const addProject = useCallback(() => {
    setData((d) => ({
      ...d,
      projects: [...d.projects, { id: uid(), name: '', description: '', techStack: [] }],
    }))
  }, [])

  const removeProject = useCallback((id: string) => {
    setData((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== id) }))
  }, [])

  const updateProject = useCallback((id: string, u: Partial<ProjectEntry>) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((x) => (x.id === id ? { ...x, ...u } : x)),
    }))
  }, [])

  const setSkills = useCallback((s: SkillsCategories) => {
    setData((d) => ({ ...d, skills: s }))
  }, [])

  const addSkill = useCallback((category: keyof SkillsCategories, skill: string) => {
    const trimmed = skill.trim()
    if (!trimmed) return
    setData((d) => {
      const list = d.skills[category]
      if (list.includes(trimmed)) return d
      return {
        ...d,
        skills: { ...d.skills, [category]: [...list, trimmed] },
      }
    })
  }, [])

  const removeSkill = useCallback((category: keyof SkillsCategories, skill: string) => {
    setData((d) => ({
      ...d,
      skills: {
        ...d.skills,
        [category]: d.skills[category].filter((s) => s !== skill),
      },
    }))
  }, [])

  const addSuggestedSkills = useCallback(() => {
    setData((d) => ({
      ...d,
      skills: {
        technical: [...new Set([...d.skills.technical, 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'GraphQL'])],
        soft: [...new Set([...d.skills.soft, 'Team Leadership', 'Problem Solving'])],
        tools: [...new Set([...d.skills.tools, 'Git', 'Docker', 'AWS'])],
      },
    }))
  }, [])

  const setLinks = useCallback((l: Partial<Links>) => {
    setData((d) => ({ ...d, links: { ...d.links, ...l } }))
  }, [])

  const loadSampleData = useCallback(() => {
    setData(JSON.parse(JSON.stringify(sampleData)))
  }, [])

  return (
    <ResumeContext.Provider
      value={{
        ...data,
        setPersonal,
        setSummary,
        setEducation,
        addEducation,
        removeEducation,
        updateEducation,
        setExperience,
        addExperience,
        removeExperience,
        updateExperience,
        setProjects,
        addProject,
        removeProject,
        updateProject,
        setSkills,
        addSkill,
        removeSkill,
        addSuggestedSkills,
        setLinks,
        loadSampleData,
      }}
    >
      {children}
    </ResumeContext.Provider>
  )
}

export function useResume() {
  const ctx = useContext(ResumeContext)
  if (!ctx) throw new Error('useResume must be used within ResumeProvider')
  return ctx
}
