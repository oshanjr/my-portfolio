import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

const initialProjects = [
  {
    title: "CasioCafe",
    description: "A high-performance native Android application built with Java and modern Android architecture components. Features real-time ordering and seamless UI.",
    icon: "Smartphone",
    tags: ["Java", "Android SDK", "Firebase", "Material Design"],
    className: "md:col-span-2 md:row-span-2 bg-gradient-to-br from-surface to-background border-border hover:border-accent/50",
    order: 1
  },
  {
    title: "E-commerce Platform",
    description: "A scalable, Shopify-style e-commerce platform tailored for the Sri Lankan market. Built with Next.js for SSR performance and SEO optimization.",
    icon: "ShoppingCart",
    tags: ["Next.js", "React", "Tailwind CSS", "Stripe"],
    className: "md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50",
    order: 2
  },
  {
    title: "Bug Bounty Hunter",
    description: "Recognized on Intigriti and Bugcrowd for identifying critical vulnerabilities in enterprise systems.",
    icon: "ShieldAlert",
    tags: ["Cybersecurity", "Penetration Testing", "Web Sec"],
    className: "md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50",
    order: 3
  }
];

const initialReleases = [
  {
    title: "Cybernetic Dawn",
    type: "Single",
    genre: "Techno",
    date: "2026",
    duration: "5:08",
    cover: "bg-gradient-to-br from-blue-900 to-black",
    order: 1
  },
  {
    title: "Neon Pulse",
    type: "EP",
    genre: "Future Rave",
    date: "2025",
    duration: "14:20",
    cover: "bg-gradient-to-br from-purple-900 to-black",
    order: 2
  },
  {
    title: "System Override",
    type: "Single",
    genre: "Dark Techno",
    date: "2025",
    duration: "6:15",
    cover: "bg-gradient-to-br from-red-900 to-black",
    order: 3
  },
  {
    title: "Neural Link",
    type: "Album",
    genre: "Electronic",
    date: "2024",
    duration: "45:00",
    cover: "bg-gradient-to-br from-green-900 to-black",
    order: 4
  }
];

export async function seedDatabase() {
  try {
    const projectsSnap = await getDocs(collection(db, 'projects'));
    if (projectsSnap.empty) {
      for (const p of initialProjects) {
        await setDoc(doc(collection(db, 'projects')), p);
      }
    }

    const releasesSnap = await getDocs(collection(db, 'releases'));
    if (releasesSnap.empty) {
      for (const r of initialReleases) {
        await setDoc(doc(collection(db, 'releases')), r);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}
