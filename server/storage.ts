import { type User, type InsertUser, type RoutineItem, type InsertRoutineItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Routine Items CRUD
  getRoutineItems(dayOfWeek: number): Promise<RoutineItem[]>;
  getAllRoutineItems(): Promise<RoutineItem[]>;
  getRoutineItem(id: string): Promise<RoutineItem | undefined>;
  createRoutineItem(item: InsertRoutineItem): Promise<RoutineItem>;
  updateRoutineItem(id: string, item: Partial<InsertRoutineItem>): Promise<RoutineItem>;
  deleteRoutineItem(id: string): Promise<void>;
  deleteRoutineItemsByDay(dayOfWeek: number): Promise<void>;
  copyDayRoutines(sourceDayOfWeek: number, targetDayOfWeek: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private routineItems: Map<string, RoutineItem>;

  constructor() {
    this.users = new Map();
    this.routineItems = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Routine Items Methods
  async getRoutineItems(dayOfWeek: number): Promise<RoutineItem[]> {
    return Array.from(this.routineItems.values()).filter(
      (item) => item.dayOfWeek === dayOfWeek,
    );
  }

  async getAllRoutineItems(): Promise<RoutineItem[]> {
    return Array.from(this.routineItems.values());
  }

  async getRoutineItem(id: string): Promise<RoutineItem | undefined> {
    return this.routineItems.get(id);
  }

  async createRoutineItem(insertItem: InsertRoutineItem): Promise<RoutineItem> {
    const id = randomUUID();
    const item: RoutineItem = { 
      ...insertItem, 
      id,
      alarmEnabled: insertItem.alarmEnabled ?? 1,
    };
    this.routineItems.set(id, item);
    return item;
  }

  async updateRoutineItem(id: string, updates: Partial<InsertRoutineItem>): Promise<RoutineItem> {
    const existing = this.routineItems.get(id);
    if (!existing) {
      throw new Error("Routine item not found");
    }
    const updated: RoutineItem = { ...existing, ...updates };
    this.routineItems.set(id, updated);
    return updated;
  }

  async deleteRoutineItem(id: string): Promise<void> {
    this.routineItems.delete(id);
  }

  async deleteRoutineItemsByDay(dayOfWeek: number): Promise<void> {
    const itemsToDelete = Array.from(this.routineItems.entries())
      .filter(([_, item]) => item.dayOfWeek === dayOfWeek)
      .map(([id]) => id);
    
    itemsToDelete.forEach((id) => this.routineItems.delete(id));
  }

  async copyDayRoutines(sourceDayOfWeek: number, targetDayOfWeek: number): Promise<void> {
    const sourceItems = await this.getRoutineItems(sourceDayOfWeek);
    
    sourceItems.forEach((sourceItem) => {
      const newItem: RoutineItem = {
        ...sourceItem,
        id: randomUUID(),
        dayOfWeek: targetDayOfWeek,
      };
      this.routineItems.set(newItem.id, newItem);
    });
  }
}

export const storage = new MemStorage();
