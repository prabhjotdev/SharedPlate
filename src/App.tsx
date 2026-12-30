import { Routes, Route, Navigate } from 'react-router-dom'

// Pages
import LoginPage from './pages/LoginPage'
import MyRecipesPage from './pages/MyRecipesPage'
import LibraryPage from './pages/LibraryPage'
import RecipeViewPage from './pages/RecipeViewPage'
import LibraryViewPage from './pages/LibraryViewPage'
import AskAiPage from './pages/AskAiPage'
import AddRecipePage from './pages/AddRecipePage'
import EditRecipePage from './pages/EditRecipePage'
import SettingsPage from './pages/SettingsPage'
import HouseholdSetupPage from './pages/HouseholdSetupPage'
import ShoppingListPage from './pages/ShoppingListPage'
import RestrictionsPage from './pages/RestrictionsPage'
import MealPlannerPage from './pages/MealPlannerPage'
import ShoppingTrip from './components/shopping/ShoppingTrip'

// Components
import Layout from './components/layout/Layout'
import AuthProvider from './components/auth/AuthProvider'
import { HouseholdLoaded, HouseholdRoute, ProtectedRoute } from './components/auth/RouteGuards'
import HouseholdProvider from './components/household/HouseholdProvider'
import ThemeProvider from './components/theme/ThemeProvider'
import Toast from './components/common/Toast'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HouseholdProvider>
          <Routes>
            {/* Public route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Household setup - requires auth but not household */}
            <Route
              path="/household-setup"
              element={
                <ProtectedRoute>
                  <HouseholdLoaded>
                    <HouseholdSetupPage />
                  </HouseholdLoaded>
                </ProtectedRoute>
              }
            />

            {/* Protected routes - require auth + household */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HouseholdRoute>
                    <Layout />
                  </HouseholdRoute>
                </ProtectedRoute>
              }
            >
              <Route index element={<MyRecipesPage />} />
              <Route path="library" element={<LibraryPage />} />
              <Route path="shopping" element={<ShoppingListPage />}>
                <Route path="trip" element={<ShoppingTrip />} />
              </Route>
              <Route path="meal-planner" element={<MealPlannerPage />} />
              <Route path="recipe/:id" element={<RecipeViewPage />} />
              <Route path="recipe/:id/edit" element={<EditRecipePage />} />
              <Route path="library/:id" element={<LibraryViewPage />} />
              <Route path="new" element={<AddRecipePage />} />
            </Route>

            {/* Settings (outside layout to have its own header) */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <HouseholdRoute>
                    <SettingsPage />
                  </HouseholdRoute>
                </ProtectedRoute>
              }
            />

            {/* Ask AI */}
            <Route
              path="/library/ask"
              element={
                <ProtectedRoute>
                  <HouseholdRoute>
                    <AskAiPage />
                  </HouseholdRoute>
                </ProtectedRoute>
              }
            />

            {/* Restrictions */}
            <Route
              path="/restrictions"
              element={
                <ProtectedRoute>
                  <HouseholdRoute>
                    <RestrictionsPage />
                  </HouseholdRoute>
                </ProtectedRoute>
              }
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Global Toast */}
          <Toast />
        </HouseholdProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
