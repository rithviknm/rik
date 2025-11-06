
import React from 'react';

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  image: string;
}

export interface MythFact {
  myth: string;
  fact: string;
}

export enum BloodType {
  APos = "A+",
  ANeg = "A-",
  BPos = "B+",
  BNeg = "B-",
  ABPos = "AB+",
  ABNeg = "AB-",
  OPos = "O+",
  ONeg = "O-",
}

export interface DonationItem {
  id: number;
  name: string;
  description: string;
  image: string;
  category: 'Food' | 'Education' | 'Health' | 'Comfort';
}

export interface NGO {
  name: string;
  location: string;
  needs: string[];
  contact: string;
}

export interface AccessibilitySettings {
  fontSize: 'base' | 'lg' | 'xl';
  contrast: 'normal' | 'high';
  screenReader: boolean;
}

export interface AccessibilityContextType {
  accessibility: AccessibilitySettings;
  setAccessibility: React.Dispatch<React.SetStateAction<AccessibilitySettings>>;
}

export interface Judge {
    id: string; // Comes from Supabase Auth
    email: string;
}

export interface Project {
    id: number;
    name: string;
    description: string;
}

export interface Score {
    id: number;
    project_id: number;
    judge_id: string;
    innovation: number;
    impact: number;
    presentation: number;
    feedback: string;
}