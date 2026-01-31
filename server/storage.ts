// Storage interface - using auth storage from Replit integration
// Additional app-specific storage operations can be added here

export interface IStorage {
  // Add app-specific storage methods here
}

export class MemStorage implements IStorage {
  // Add app-specific storage methods here
}

export const storage = new MemStorage();
