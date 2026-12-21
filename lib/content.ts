import type { TempleContent } from "./schema";
export type {TempleContent, Timing, Event, ContentResponse, AdministratorRole} from "./schema";

export const defaultContent: TempleContent = {
  announcement: "Om Sai Ram! Welcome to our temple website.",
  about: "A sacred space for devotion, peace and community, the Shiva Sai Baba Temple welcomes devotees from all walks of life. Inspired by the teachings of faith, patience and selfless service, we come together in prayer, celebration and compassion.",
  timings: [
    { name: "Temple opens", time: "6:00 AM", note: "Morning darshan" },
    { name: "Morning aarti", time: "7:00 AM", note: "Daily prayer" },
    { name: "Midday aarti", time: "12:00 PM", note: "Afternoon worship" },
    { name: "Evening aarti", time: "6:30 PM", note: "Evening prayer" },
    { name: "Temple closes", time: "9:00 PM", note: "End of daily darshan" }
  ],
  events: [
    { name: "Thursday Bhajan", detail: "A devotional gathering of prayers and bhajans.", category: "Weekly worship" },
    { name: "Guru Purnima", detail: "Come together in devotion and honour the Guru.", category: "Festival" },
    { name: "Annadan Seva", detail: "Share the spirit of service through community meals.", category: "Community service" }
  ],
  sevas: [
    {name:"Aarti & Pooja", description:"Offer prayers and experience the peace of daily rituals."},
    {name:"Abhisheka Seva",description:"Take part in traditional offerings and sacred worship."},
    {name:"Annadan Seva",description:"Support the tradition of sharing food with the community."},
    {name:"Volunteer Seva",description:"Serve the temple and fellow devotees with compassion."}
  ],
  facilities: [
    {name:"Senior citizen assistance",description:"Learn about accessible visitor support and assistance."},
    {name:"Drinking water",description:"Visitor amenities and essential facilities."},
    {name:"Devotee information",description:"Guidance for a smooth and peaceful temple visit."}
  ],
  projects: [],
  gallery: [],
  address: "",
  phone: "",
  email: "",
  mapUrl:"",
  donationDescription: "Your support helps sustain the temple, spiritual activities and community service. Choose a donation purpose and contribute with a generous heart.",
  donationPurposes: ["Temple maintenance","Annadan seva","Religious activities","General donation"]
};
