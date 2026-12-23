import { useEffect, useState } from 'react';
import { seedProjects } from '../data/demoData.js';

const PROJECTS_KEY = 'fieldnote-demo-projects';

function readProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_KEY);
    if (!saved) return seedProjects;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seedProjects;
  } catch {
    return seedProjects;
  }
}

export function useStoredProjects() {
  const [projects, setProjects] = useState(readProjects);

  useEffect(() => {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  }, [projects]);

  function resetProjects() {
    setProjects(seedProjects);
  }
  //resetProjects function allows resetting the projects to the initial seed data

  return { projects, setProjects, resetProjects };
}
