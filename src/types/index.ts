// Recipe Types

export type Category =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snacks'
  | 'desserts'
  | 'vegetarian'
  | 'quick-meals';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface SharedRecipe {
  id: string;
  title: string;
  ingredients: string;
  steps: string;
  notes?: string;
  servings?: number;
  prepTime?: number; // in minutes
  cookTime?: number; // in minutes
  difficulty?: Difficulty;
  category?: string; // Custom category ID or default category name
  isFavorite?: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  copiedFromLibrary?: string | null;
  householdId?: string;
}

// Household Types

export type MemberRole = 'owner' | 'admin' | 'member';
export type MemberPermission = 'full' | 'view-only';

export interface HouseholdMember {
  uid: string;
  email: string;
  displayName: string | null;
  role: MemberRole;
  permission: MemberPermission;
  joinedAt: Date;
}

export interface Household {
  id: string;
  name: string;
  createdBy: string;
  createdAt: Date;
  members: HouseholdMember[];
}

export interface InviteCode {
  id: string;
  code: string;
  householdId: string;
  householdName: string;
  createdBy: string;
  createdAt: Date;
  expiresAt: Date | null; // null means never expires
  used: boolean;
}

export interface LibraryRecipe {
  id: string;
  title: string;
  ingredients: string;
  steps: string;
  category: Category;
  servings?: number;
  prepTime?: number; // in minutes
  cookTime?: number; // in minutes
  difficulty?: Difficulty;
  householdId?: string; // Only on recipes in the household's own part of the library
  source?: 'ai';
}

// Auth Types

export interface User {
  uid: string;
  email: string;
  displayName: string | null;
}

// Redux State Types

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAllowed: boolean;
  loading: boolean; // true until it is certain whether someone is signed in
  error: string | null;
  attempt: number; // goes up to try again
}

export interface RecipesState {
  items: SharedRecipe[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
}

export interface LibraryState {
  items: LibraryRecipe[];
  loading: boolean;
  error: string | null;
  tab: 'everyone' | 'household';
  householdItems: LibraryRecipe[];
  householdStatus: 'loading' | 'ready' | 'error';
  selectedCategory: string; // a default category, a custom category's id, or 'all'
}

export interface UIState {
  toastMessage: string | null;
  toastType: 'success' | 'error' | null;
}

export interface HouseholdState {
  household: Household | null;
  inviteCodes: InviteCode[];
  loading: boolean; // true until it is certain whether there is a household
  error: string | null;
  attempt: number; // goes up to try again
}

// Shopping List Types

export type DefaultShoppingCategory =
  | 'produce'
  | 'fruits'
  | 'dairy'
  | 'meat'
  | 'bakery'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'household'
  | 'other';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  category: string; // Can be default or custom category
  isChecked: boolean;
  isFavorite: boolean;
  note?: string;
  addedBy: string;
  addedByName?: string;
  householdId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomCategory {
  id: string;
  name: string;
  householdId: string;
  createdBy: string;
  createdAt: Date;
}

export interface ShoppingListState {
  items: ShoppingItem[];
  customCategories: CustomCategory[];
  loading: boolean;
  error: string | null;
}

// Recipe Categories Types (Custom categories for filtering)

export interface RecipeCategory {
  id: string;
  name: string;
  householdId: string;
  createdBy: string;
  createdAt: Date;
}

// Restriction Types (ingredients to avoid)

/** Whose list it is: a user id, or null for the household's own. */
export type RestrictionOwner = string | null;

/** A shared filter from before each person had a list. */
export interface OldDietaryFilter {
  id: string;
  name: string;
  blockedIngredients: string[];
  handledBy: string[]; // Users who have moved it to a list or don't need it
}

export interface RestrictionData {
  household: string[];
  personal: Record<string, string[]>; // By user id
  oldFilters: OldDietaryFilter[];
  activeFilterId: string | null; // The old filter this user had turned on
}

export interface RestrictionsState extends RestrictionData {
  status: 'loading' | 'ready' | 'error'; // Unless ready, recipes have not been checked
}

// Meal Planner Types

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealPlanItem {
  id: string;
  recipeId: string;
  recipeTitle: string;
  date: string; // ISO date string YYYY-MM-DD
  mealSlot: MealSlot;
  householdId: string;
  addedBy: string;
  /** Whose meal it is; null means everyone. Meals from before this existed belong to addedBy. */
  forUserId?: string | null;
  createdAt: Date;
}

export interface RootState {
  auth: AuthState;
  recipes: RecipesState;
  library: LibraryState;
  ui: UIState;
  household: HouseholdState;
  shopping: ShoppingListState;
  restrictions: RestrictionsState;
}
