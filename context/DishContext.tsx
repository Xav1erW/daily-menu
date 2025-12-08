'use client';

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { Dish, DishFormData } from '../types/dish';
import { supabase } from '../lib/supabase';

interface DishState {
  dishes: Dish[];
  selectedTags: string[];
  isSelecting: boolean;
  selectedDish: Dish | null;
  selectedDishIds: string[];
  isBatchMode: boolean;
  isLoading: boolean;
  error: string | null;
}

type DishAction =
  | { type: 'ADD_DISH'; payload: Dish }
  | { type: 'EDIT_DISH'; payload: { dish_id: string; data: DishFormData } }
  | { type: 'DELETE_DISH'; payload: string }
  | { type: 'TOGGLE_TAG'; payload: string }
  | { type: 'CLEAR_TAGS' }
  | { type: 'START_SELECTION' }
  | { type: 'STOP_SELECTION'; payload: Dish | null }
  | { type: 'SET_DISHES'; payload: Dish[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SELECT_DISH'; payload: string }
  | { type: 'DESELECT_DISH'; payload: string }
  | { type: 'TOGGLE_DISH_SELECTION'; payload: string }
  | { type: 'CLEAR_SELECTIONS' }
  | { type: 'BATCH_ADD_TAGS'; payload: { dishIds: string[]; tags: string[] } }
  | { type: 'TOGGLE_BATCH_MODE' }
  | { type: 'EXIT_BATCH_MODE' };

interface DishContextType {
  state: DishState;
  addDish: (dish: DishFormData) => Promise<void>;
  editDish: (dish_id: string, data: DishFormData) => Promise<void>;
  deleteDish: (dish_id: string) => Promise<void>;
  toggleTag: (tag: string) => void;
  clearTags: () => void;
  startSelection: () => void;
  stopSelection: (dish: Dish | null) => void;
  toggleDishSelection: (dish_id: string) => void;
  clearSelections: () => void;
  batchAddTags: (dishIds: string[], tags: string[]) => Promise<void>;
  toggleBatchMode: () => void;
  exitBatchMode: () => void;
  getFilteredDishes: () => Dish[];
  randomSelectDish: () => Dish | null;
  refreshDishes: () => Promise<void>;
}

const initialState: DishState = {
  dishes: [],
  selectedTags: [],
  isSelecting: false,
  selectedDish: null,
  selectedDishIds: [],
  isBatchMode: false,
  isLoading: false,
  error: null,
};

const DishContext = createContext<DishContextType | undefined>(undefined);

function dishReducer(state: DishState, action: DishAction): DishState {
  switch (action.type) {
    case 'ADD_DISH':
      const newDishes = [...state.dishes, action.payload];
      return { ...state, dishes: newDishes, error: null };
    
    case 'EDIT_DISH':
      const editedDishes = state.dishes.map(dish =>
        dish.dish_id === action.payload.dish_id
          ? { ...dish, ...action.payload.data }
          : dish
      );
      return { ...state, dishes: editedDishes, error: null };
    
    case 'DELETE_DISH':
      const filteredDishes = state.dishes.filter(
        dish => dish.dish_id !== action.payload
      );
      return { ...state, dishes: filteredDishes, error: null };
    
    case 'TOGGLE_TAG':
      const tag = action.payload;
      const newSelectedTags = state.selectedTags.includes(tag)
        ? state.selectedTags.filter(t => t !== tag)
        : [...state.selectedTags, tag];
      return { ...state, selectedTags: newSelectedTags };
    
    case 'CLEAR_TAGS':
      return { ...state, selectedTags: [] };
    
    case 'START_SELECTION':
      return { ...state, isSelecting: true };
    
    case 'STOP_SELECTION':
      return { ...state, isSelecting: false, selectedDish: action.payload };
    
    case 'SET_DISHES':
      return { ...state, dishes: action.payload, isLoading: false, error: null };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SELECT_DISH':
      return { ...state, selectedDishIds: [...state.selectedDishIds, action.payload] };
    
    case 'DESELECT_DISH':
      return { ...state, selectedDishIds: state.selectedDishIds.filter(id => id !== action.payload) };
    
    case 'TOGGLE_DISH_SELECTION':
      const dishId = action.payload;
      return {
        ...state,
        selectedDishIds: state.selectedDishIds.includes(dishId)
          ? state.selectedDishIds.filter(id => id !== dishId)
          : [...state.selectedDishIds, dishId]
      };
    
    case 'CLEAR_SELECTIONS':
      return { ...state, selectedDishIds: [] };
    
    case 'BATCH_ADD_TAGS':
      const { dishIds, tags } = action.payload;
      const updatedDishes = state.dishes.map(dish => {
        if (dishIds.includes(dish.dish_id)) {
          // 只添加不存在的标签
          const newTags = [...dish.tags];
          tags.forEach(tag => {
            if (!newTags.includes(tag)) {
              newTags.push(tag);
            }
          });
          return { ...dish, tags: newTags };
        }
        return dish;
      });
      return { ...state, dishes: updatedDishes, error: null };
    
    case 'TOGGLE_BATCH_MODE':
      return { ...state, isBatchMode: !state.isBatchMode };
    
    case 'EXIT_BATCH_MODE':
      return { ...state, isBatchMode: false, selectedDishIds: [] };
    
    default:
      return state;
  }
}

export function DishProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dishReducer, initialState);

  // 从 API 加载所有菜品
  const fetchDishes = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const url = new URL('/api/dishes', window.location.origin);
      
      // 如果有筛选标签，添加到查询参数
      if (state.selectedTags.length > 0) {
        state.selectedTags.forEach(tag => {
          url.searchParams.append('tags', tag);
        });
      }
      
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dishes');
      }
      
      const dishes = await response.json();
      dispatch({ type: 'SET_DISHES', payload: dishes as Dish[] });
    } catch (error) {
      console.error('Error fetching dishes:', error);
      dispatch({ type: 'SET_ERROR', payload: '加载菜品失败' });
    }
  };

  // 初始加载数据
  useEffect(() => {
    fetchDishes();
  }, []);

  const refreshDishes = async () => {
    await fetchDishes();
  };

  const getFilteredDishes = () => {
    if (state.selectedTags.length === 0) {
      return state.dishes;
    }
    return state.dishes.filter(dish =>
      state.selectedTags.every(tag => dish.tags.includes(tag))
    );
  };

  const randomSelectDish = () => {
    const filteredDishes = getFilteredDishes();
    if (filteredDishes.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * filteredDishes.length);
    return filteredDishes[randomIndex];
  };

  const addDish = async (dish: DishFormData) => {
    try {
      // 验证用户登录状态
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('用户未登录');
      }
      
      const newDish = {
        name: dish.name,
        image_url: dish.image_url,
        tags: dish.tags,
        creation_date: new Date().toISOString().split('T')[0],
      };

      const response = await fetch('/api/dishes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newDish),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add dish');
      }
      
      const addedDish = await response.json();
      dispatch({ type: 'ADD_DISH', payload: addedDish as Dish });
    } catch (error) {
      console.error('Error adding dish:', error);
      dispatch({ type: 'SET_ERROR', payload: '添加菜品失败' });
    }
  };

  const editDish = async (dish_id: string, data: DishFormData) => {
    try {
      // 验证用户登录状态
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('用户未登录');
      }
      
      const response = await fetch(`/api/dishes/${dish_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Failed to edit dish');
      }
      
      dispatch({ type: 'EDIT_DISH', payload: { dish_id, data } });
    } catch (error) {
      console.error('Error editing dish:', error);
      dispatch({ type: 'SET_ERROR', payload: '编辑菜品失败' });
    }
  };

  const deleteDish = async (dish_id: string) => {
    try {
      // 验证用户登录状态
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('用户未登录');
      }
      
      const response = await fetch(`/api/dishes/${dish_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete dish');
      }
      
      dispatch({ type: 'DELETE_DISH', payload: dish_id });
    } catch (error) {
      console.error('Error deleting dish:', error);
      dispatch({ type: 'SET_ERROR', payload: '删除菜品失败' });
    }
  };

  const toggleTag = (tag: string) => {
    dispatch({ type: 'TOGGLE_TAG', payload: tag });
  };

  const clearTags = () => {
    dispatch({ type: 'CLEAR_TAGS' });
  };

  const startSelection = () => {
    dispatch({ type: 'START_SELECTION' });
  };

  const stopSelection = (dish: Dish | null) => {
    dispatch({ type: 'STOP_SELECTION', payload: dish });
  };

  const toggleDishSelection = (dish_id: string) => {
    dispatch({ type: 'TOGGLE_DISH_SELECTION', payload: dish_id });
  };

  const clearSelections = () => {
    dispatch({ type: 'CLEAR_SELECTIONS' });
  };

  const batchAddTags = async (dishIds: string[], tags: string[]) => {
    try {
      // 验证用户登录状态
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('用户未登录');
      }

      // 批量更新每个菜品
      for (const dishId of dishIds) {
        const dish = state.dishes.find(d => d.dish_id === dishId);
        if (dish) {
          // 只添加不存在的标签
          const existingTags = new Set(dish.tags);
          const newTags = tags.filter(tag => !existingTags.has(tag));
          
          if (newTags.length > 0) {
            const updatedTags = [...dish.tags, ...newTags];
            const response = await fetch(`/api/dishes/${dishId}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ ...dish, tags: updatedTags }),
            });
            
            if (!response.ok) {
              throw new Error('Failed to update dish tags');
            }
          }
        }
      }
      
      // 更新本地状态
      dispatch({ type: 'BATCH_ADD_TAGS', payload: { dishIds, tags } });
    } catch (error) {
      console.error('Error batch adding tags:', error);
      dispatch({ type: 'SET_ERROR', payload: '批量添加标签失败' });
    }
  };

  const toggleBatchMode = () => {
    dispatch({ type: 'TOGGLE_BATCH_MODE' });
  };

  const exitBatchMode = () => {
    dispatch({ type: 'EXIT_BATCH_MODE' });
  };

  const value = {
    state,
    addDish,
    editDish,
    deleteDish,
    toggleTag,
    clearTags,
    startSelection,
    stopSelection,
    toggleDishSelection,
    clearSelections,
    batchAddTags,
    toggleBatchMode,
    exitBatchMode,
    getFilteredDishes,
    randomSelectDish,
    refreshDishes,
  };

  return <DishContext.Provider value={value}>{children}</DishContext.Provider>;
}

export function useDishContext() {
  const context = useContext(DishContext);
  if (context === undefined) {
    throw new Error('useDishContext must be used within a DishProvider');
  }
  return context;
}
