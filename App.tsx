import React, { useState, useEffect, useCallback } from "react";
import { 
  Search, 
  Star, 
  Clock, 
  Users, 
  ChevronLeft, 
  ChevronRight, 
  X,
  ChefHat,
  Info,
  UtensilsCrossed,
  ArrowUpDown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Nutrients {
  calories?: string;
  carbohydrateContent?: string;
  cholesterolContent?: string;
  fiberContent?: string;
  proteinContent?: string;
  saturatedFatContent?: string;
  sodiumContent?: string;
  sugarContent?: string;
  fatContent?: string;
  unsaturatedFatContent?: string;
}

interface Recipe {
  id: number;
  continent: string;
  country_state: string;
  cuisine: string;
  title: string;
  url: string;
  rating: number | null;
  prep_time: number | null;
  cook_time: number | null;
  total_time: number | null;
  description: string;
  ingredients: string[];
  instructions: string[];
  nutrients: Nutrients;
  serves: string;
}

const StarRating = ({ rating }: { rating: number | null }) => {
  if (rating === null) return <span className="text-gray-400 text-sm italic">N/A</span>;
  
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          className={star <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
        />
      ))}
      <span className="ml-1 text-xs font-medium text-gray-600">{rating.toFixed(1)}</span>
    </div>
  );
};

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    calories: "",
    rating: "",
    total_time: "",
    cuisine: ""
  });

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      let url = "";
      if (isSearching || Object.values(filters).some(v => v !== "")) {
        const params = new URLSearchParams();
        if (searchQuery) params.append("title", searchQuery);
        if (filters.calories) params.append("calories", filters.calories);
        if (filters.rating) params.append("rating", filters.rating);
        if (filters.total_time) params.append("total_time", filters.total_time);
        if (filters.cuisine) params.append("cuisine", filters.cuisine);
        url = `/api/recipes/search?${params.toString()}`;
      } else {
        url = `/api/recipes?page=${page}&limit=${limit}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (isSearching || Object.values(filters).some(v => v !== "")) {
        setRecipes(data.data);
        setTotal(data.data.length);
      } else {
        setRecipes(data.data);
        setTotal(data.total);
      }
    } catch (error) {
      console.error("Error fetching recipes:", error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchQuery, isSearching, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecipes();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchRecipes]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    setIsSearching(val.length > 0);
    if (val.length > 0) setPage(1);
  };

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white">CookWith</h1>
            </div>
            
            <div className="flex items-center gap-2 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  placeholder="Search recipes by title..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-800 border-transparent focus:bg-slate-700 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-900/50 rounded-xl transition-all outline-none text-slate-100 placeholder:text-slate-500"
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-xl border transition-all flex items-center gap-2 text-sm font-medium ${showFilters ? 'bg-emerald-900/30 border-emerald-800 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'}`}
              >
                <ArrowUpDown size={18} />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </div>

          {/*Filters*/}
          <AnimatePresence>
            {showFilters && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-t border-slate-800 mt-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Calories (e.g. &lt;400)</label>
                    <input 
                      type="text" 
                      placeholder="Enter Value"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm outline-none focus:border-emerald-400 text-slate-100"
                      value={filters.calories}
                      onChange={(e) => handleFilterChange('calories', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rating (e.g. &gt;4.0)</label>
                    <input 
                      type="text" 
                      placeholder="Enter Value"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm outline-none focus:border-emerald-400 text-slate-100"
                      value={filters.rating}
                      onChange={(e) => handleFilterChange('rating', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Time (e.g. &lt;60)</label>
                    <input 
                      type="text" 
                      placeholder="Enter Value"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm outline-none focus:border-emerald-400 text-slate-100"
                      value={filters.total_time}
                      onChange={(e) => handleFilterChange('total_time', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cuisine</label>
                    <select 
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm outline-none focus:border-emerald-400 text-slate-100"
                      value={filters.cuisine}
                      onChange={(e) => handleFilterChange('cuisine', e.target.value)}
                    >
                      <option value="">All Cuisines</option>
                      <option value="Amish and Mennonite Recipes">Amish and Mennonite Recipes</option>
                      <option value="Apple Muffins">Apple Muffins</option>
                      <option value="Bagels">Bagels</option>
                      <option value="Baked Pancakes">Baked Pancakes</option>
                      <option value="Banana Bread">Banana Bread</option>
                      <option value="Banana Cake">Banana Cake</option>
                      <option value="Banana Muffins">Banana Muffins</option>
                      <option value="Banana Nut Bread">Banana Nut Bread</option>
                      <option value="Banana Pancakes">Banana Pancakes</option>
                      <option value="Banana Pudding">Banana Pudding</option>
                      <option value="Banana Smoothies">Banana Smoothies</option>
                      <option value="Biscuit">Biscuit</option>
                      <option value="Blintz">Blintz</option>
                      <option value="Blueberry Muffins">Blueberry Muffins</option>
                      <option value="Blueberry Smoothies">Blueberry Smoothies</option>
                      <option value="Boston">Boston</option>
                      <option value="Bourbon Drinks">Bourbon Drinks</option>
                      <option value="Bran Muffins">Bran Muffins</option>
                      <option value="Breakfast Bacon">Breakfast Bacon</option>
                      <option value="Breakfast Beef">Breakfast Beef</option>
                      <option value="Breakfast Bowls">Breakfast Bowls</option>
                      <option value="Breakfast Bread">Breakfast Bread</option>
                      <option value="Breakfast Burritos">Breakfast Burritos</option>
                      <option value="Breakfast Casseroles">Breakfast Casseroles</option>
                      <option value="Breakfast Cereals">Breakfast Cereals</option>
                      <option value="Breakfast Chicken">Breakfast Chicken</option>
                      <option value="Breakfast Cookies">Breakfast Cookies</option>
                      <option value="Breakfast Drinks">Breakfast Drinks</option>
                      <option value="Breakfast Eggs">Breakfast Eggs</option>
                      <option value="Breakfast Ham">Breakfast Ham</option>
                      <option value="Breakfast Meat and Seafood">Breakfast Meat and Seafood</option>
                      <option value="Breakfast Pizza">Breakfast Pizza</option>
                      <option value="Breakfast Potatoes">Breakfast Potatoes</option>
                      <option value="Breakfast Quiche">Breakfast Quiche</option>
                      <option value="Breakfast Sandwiches">Breakfast Sandwiches</option>
                      <option value="Breakfast Sausage">Breakfast Sausage</option>
                      <option value="Breakfast Seafood">Breakfast Seafood</option>
                      <option value="Breakfast Strata">Breakfast Strata</option>
                      <option value="Breakfast and Brunch">Breakfast and Brunch</option>
                      <option value="Brunswick Stew">Brunswick Stew</option>
                      <option value="Buttermilk Pancakes">Buttermilk Pancakes</option>
                      <option value="Cajun and Creole Recipes">Cajun and Creole Recipes</option>
                      <option value="Carrot Muffins">Carrot Muffins</option>
                      <option value="Catfish Recipes">Catfish Recipes</option>
                      <option value="Chess Pie">Chess Pie</option>
                      <option value="Chicken and Dumplings">Chicken and Dumplings</option>
                      <option value="Chocolate Banana Bread">Chocolate Banana Bread</option>
                      <option value="Chocolate Muffins">Chocolate Muffins</option>
                      <option value="Cinnamon Rolls">Cinnamon Rolls</option>
                      <option value="Coffee Cake">Coffee Cake</option>
                      <option value="Coffee Drinks">Coffee Drinks</option>
                      <option value="Collard Greens Recipes">Collard Greens Recipes</option>
                      <option value="Connecticut">Connecticut</option>
                      <option value="Corn Muffins">Corn Muffins</option>
                      <option value="Cranberry Muffins">Cranberry Muffins</option>
                      <option value="Creamer">Creamer</option>
                      <option value="Crepes and Blintzes">Crepes and Blintzes</option>
                      <option value="Dairy Bread">Dairy Bread</option>
                      <option value="Dairy Desserts">Dairy Desserts</option>
                      <option value="Dairy Salads">Dairy Salads</option>
                      <option value="Dairy Side Dishes">Dairy Side Dishes</option>
                      <option value="Danishes">Danishes</option>
                      <option value="Doughnuts">Doughnuts</option>
                      <option value="Drink Flavoring & Simple Syrups">Drink Flavoring & Simple Syrups</option>
                      <option value="Everyday Passover Meals">Everyday Passover Meals</option>
                      <option value="French Toast">French Toast</option>
                      <option value="French Toast Casserole">French Toast Casserole</option>
                      <option value="Fried Chicken">Fried Chicken</option>
                      <option value="Fried Green Tomatoes">Fried Green Tomatoes</option>
                      <option value="Frittata">Frittata</option>
                      <option value="Granola">Granola</option>
                      <option value="Green Smoothies">Green Smoothies</option>
                      <option value="Gumbo">Gumbo</option>
                      <option value="Ham Breakfast Casserole">Ham Breakfast Casserole</option>
                      <option value="Hanukkah Appetizers">Hanukkah Appetizers</option>
                      <option value="Hanukkah Brisket">Hanukkah Brisket</option>
                      <option value="Hanukkah Cookies">Hanukkah Cookies</option>
                      <option value="Hanukkah Doughnuts">Hanukkah Doughnuts</option>
                      <option value="Hanukkah Kugel">Hanukkah Kugel</option>
                      <option value="Hanukkah Latkes">Hanukkah Latkes</option>
                      <option value="Hanukkah Recipes">Hanukkah Recipes</option>
                      <option value="Hash Brown Breakfast Casserole">Hash Brown Breakfast Casserole</option>
                      <option value="Hash Brown Potatoes">Hash Brown Potatoes</option>
                      <option value="Healthy Breakfast and Brunch">Healthy Breakfast and Brunch</option>
                      <option value="Hurricanes">Hurricanes</option>
                      <option value="Iced Tea">Iced Tea</option>
                      <option value="Jambalaya">Jambalaya</option>
                      <option value="Jewish Recipes">Jewish Recipes</option>
                      <option value="Kolache">Kolache</option>
                      <option value="Kosher Appetizers">Kosher Appetizers</option>
                      <option value="Kosher Bread">Kosher Bread</option>
                      <option value="Kosher Chicken Salad">Kosher Chicken Salad</option>
                      <option value="Kosher Dairy Appetizers">Kosher Dairy Appetizers</option>
                      <option value="Kosher Desserts">Kosher Desserts</option>
                      <option value="Kosher Main Dishes">Kosher Main Dishes</option>
                      <option value="Kosher Meat Appetizers">Kosher Meat Appetizers</option>
                      <option value="Kosher Recipes">Kosher Recipes</option>
                      <option value="Kosher Salads">Kosher Salads</option>
                      <option value="Kosher Side Dishes">Kosher Side Dishes</option>
                      <option value="Kosher Soups and Stews">Kosher Soups and Stews</option>
                      <option value="Lattes">Lattes</option>
                      <option value="Maine">Maine</option>
                      <option value="Mango Smoothies">Mango Smoothies</option>
                      <option value="Massachusetts">Massachusetts</option>
                      <option value="Mochas">Mochas</option>
                      <option value="Monkey Bread">Monkey Bread</option>
                      <option value="Muffins">Muffins</option>
                      <option value="New England Recipes">New England Recipes</option>
                      <option value="New Hampshire">New Hampshire</option>
                      <option value="Okra Recipes">Okra Recipes</option>
                      <option value="Omelets">Omelets</option>
                      <option value="Orange Smoothies">Orange Smoothies</option>
                      <option value="Overnight Oats">Overnight Oats</option>
                      <option value="Pancakes">Pancakes</option>
                      <option value="Parve Appetizers">Parve Appetizers</option>
                      <option value="Parve Bread">Parve Bread</option>
                      <option value="Parve Desserts">Parve Desserts</option>
                      <option value="Parve Salads">Parve Salads</option>
                      <option value="Parve Side Dishes">Parve Side Dishes</option>
                      <option value="Passover Recipes">Passover Recipes</option>
                      <option value="Pastries">Pastries</option>
                      <option value="Peach Cake">Peach Cake</option>
                      <option value="Peach Cobbler">Peach Cobbler</option>
                      <option value="Peach Crisps and Crumbles">Peach Crisps and Crumbles</option>
                      <option value="Peach Desserts">Peach Desserts</option>
                      <option value="Peach Pie">Peach Pie</option>
                      <option value="Peach Recipes">Peach Recipes</option>
                      <option value="Peach Salsa">Peach Salsa</option>
                      <option value="Pecan Pie">Pecan Pie</option>
                      <option value="Poppy Seed Muffins">Poppy Seed Muffins</option>
                      <option value="Potato Breakfast Casserole">Potato Breakfast Casserole</option>
                      <option value="Potato Pancakes">Potato Pancakes</option>
                      <option value="Pralines">Pralines</option>
                      <option value="Pumpkin Muffins">Pumpkin Muffins</option>
                      <option value="Purim Recipes">Purim Recipes</option>
                      <option value="Red Velvet Cake">Red Velvet Cake</option>
                      <option value="Rhode Island">Rhode Island</option>
                      <option value="Rosh Hashanah Recipes">Rosh Hashanah Recipes</option>
                      <option value="Sausage Breakfast Casserole">Sausage Breakfast Casserole</option>
                      <option value="Savory Crepes">Savory Crepes</option>
                      <option value="Scones">Scones</option>
                      <option value="Scrambled Eggs">Scrambled Eggs</option>
                      <option value="Seder Appetizers">Seder Appetizers</option>
                      <option value="Seder Main Dishes">Seder Main Dishes</option>
                      <option value="Seder Recipes">Seder Recipes</option>
                      <option value="Seder Side Dishes">Seder Side Dishes</option>
                      <option value="Shrimp and Grits">Shrimp and Grits</option>
                      <option value="Smoothie Bowl Recipes">Smoothie Bowl Recipes</option>
                      <option value="Smoothies">Smoothies</option>
                      <option value="Soul Food Recipes">Soul Food Recipes</option>
                      <option value="Southern Appetizers">Southern Appetizers</option>
                      <option value="Southern Beef Main Dishes">Southern Beef Main Dishes</option>
                      <option value="Southern Bread">Southern Bread</option>
                      <option value="Southern Breakfast and Brunch">Southern Breakfast and Brunch</option>
                      <option value="Southern Chicken Main Dishes">Southern Chicken Main Dishes</option>
                      <option value="Southern Desserts">Southern Desserts</option>
                      <option value="Southern Drinks">Southern Drinks</option>
                      <option value="Southern Main Dishes">Southern Main Dishes</option>
                      <option value="Southern Pork Main Dishes">Southern Pork Main Dishes</option>
                      <option value="Southern Recipes">Southern Recipes</option>
                      <option value="Southern Seafood Main Dishes">Southern Seafood Main Dishes</option>
                      <option value="Southern Side Dishes">Southern Side Dishes</option>
                      <option value="Southern Soups and Stews">Southern Soups and Stews</option>
                      <option value="Sticky Buns">Sticky Buns</option>
                      <option value="Strawberry Smoothies">Strawberry Smoothies</option>
                      <option value="Sweet Crepes">Sweet Crepes</option>
                      <option value="Sweet Potato Pie">Sweet Potato Pie</option>
                      <option value="Syrups">Syrups</option>
                      <option value="Tex-Mex Recipes">Tex-Mex Recipes</option>
                      <option value="Veggie Smoothies">Veggie Smoothies</option>
                      <option value="Vermont">Vermont</option>
                      <option value="Waffles">Waffles</option>
                      <option value="Whiskey Drinks">Whiskey Drinks</option>
                      <option value="Whole Grain Pancakes">Whole Grain Pancakes</option>
                      <option value="Whole Wheat Muffins">Whole Wheat Muffins</option>
                      <option value="Zucchini Bread">Zucchini Bread</option>
                      <option value="Zucchini Muffins">Zucchini Muffins</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Show</span>
            <select 
              className="bg-slate-900 border border-slate-800 rounded-md px-2 py-1 outline-none focus:ring-2 focus:ring-emerald-900/50 text-slate-100"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              {[15, 20, 30, 50].map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <span>entries</span>
          </div>

          {!isSearching && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 disabled:opacity-30 transition-all text-slate-300"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-medium text-slate-300">Page {page} of {totalPages || 1}</span>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || totalPages === 0}
                className="p-2 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 disabled:opacity-30 transition-all text-slate-300"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-800">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Title</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Cuisine</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Rating</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Total Time</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Serves</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-6 py-4">
                        <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                      </td>
                    </tr>
                  ))
                ) : recipes.length > 0 ? (
                  recipes.map((recipe) => (
                    <tr 
                      key={recipe.id} 
                      onClick={() => setSelectedRecipe(recipe)}
                      className="hover:bg-slate-800/50 cursor-pointer transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-100 truncate max-w-[200px] group-hover:text-emerald-400 transition-colors">
                          {recipe.title}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
                          {recipe.cuisine || "General"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StarRating rating={recipe.rating} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-400">
                          <Clock size={14} />
                          {recipe.total_time ? `${recipe.total_time} min` : "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-400">
                          <Users size={14} />
                          {recipe.serves || "N/A"}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        <UtensilsCrossed size={48} strokeWidth={1} />
                        <p className="text-lg font-medium">No recipes found</p>
                        <p className="text-sm">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Recipe Details Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-800"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-emerald-900/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded">
                      {selectedRecipe.cuisine}
                    </span>
                    <StarRating rating={selectedRecipe.rating} />
                  </div>
                  <h2 className="text-2xl font-bold text-white leading-tight">
                    {selectedRecipe.title}
                  </h2>
                </div>
                <button 
                  onClick={() => setSelectedRecipe(null)}
                  className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto space-y-8">
                {/* Description */}
                <section>
                  <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Info size={16} className="text-emerald-400" />
                    Description
                  </h3>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedRecipe.description}
                  </p>
                </section>

                {/* Location Info */}
                {(selectedRecipe.continent || selectedRecipe.country_state) && (
                  <section>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</h3>
                    <p className="text-slate-300">
                      {[selectedRecipe.country_state, selectedRecipe.continent].filter(Boolean).join(", ")}
                    </p>
                  </section>
                )}

                {/* Ingredients */}
                {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
                  <section>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <ChefHat size={16} className="text-emerald-400" />
                      Ingredients
                    </h3>
                    <ul className="space-y-2">
                      {selectedRecipe.ingredients.map((ingredient, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-slate-300">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-900/30 text-emerald-400 text-xs flex-shrink-0 mt-0.5">•</span>
                          <span>{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Instructions */}
                {selectedRecipe.instructions && selectedRecipe.instructions.length > 0 && (
                  <section>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Info size={16} className="text-emerald-400" />
                      Instructions
                    </h3>
                    <ol className="space-y-3">
                      {selectedRecipe.instructions.map((instruction, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-300">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-900/30 text-emerald-400 text-xs font-semibold flex-shrink-0">{idx + 1}</span>
                          <span className="pt-0.5">{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* Times Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Prep Time</p>
                    <p className="text-lg font-semibold text-slate-100">{selectedRecipe.prep_time ? `${selectedRecipe.prep_time}m` : "N/A"}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cook Time</p>
                    <p className="text-lg font-semibold text-slate-100">{selectedRecipe.cook_time ? `${selectedRecipe.cook_time}m` : "N/A"}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Time</p>
                    <p className="text-lg font-semibold text-emerald-400">{selectedRecipe.total_time ? `${selectedRecipe.total_time}m` : "N/A"}</p>
                  </div>
                </div>

                {/* Nutrients Table */}
                <section>
                  <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <UtensilsCrossed size={16} className="text-emerald-400" />
                    Nutritional Information
                  </h3>
                  <div className="border border-slate-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-slate-800">
                        {Object.entries(selectedRecipe.nutrients).map(([key, value]) => (
                          <tr key={key} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-2.5 text-slate-400 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium text-slate-100">
                              {value || "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Footer */}
              <div className="p-6 bg-slate-800/50 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <Users size={16} />
                  <span>Serves {selectedRecipe.serves}</span>
                </div>
                <button 
                  onClick={() => setSelectedRecipe(null)}
                  className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-500 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
