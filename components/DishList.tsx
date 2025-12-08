'use client';

import React, { useState } from 'react';
import { Dish } from '../types/dish';
import { AddDishForm } from './AddDishForm';
import { useDishContext } from '../context/DishContext';

interface DishListProps {
  dishes: Dish[];
  onEdit: (dish_id: string, data: any) => void;
  onDelete: (dish_id: string) => void;
}

export function DishList({ dishes, onEdit, onDelete }: DishListProps) {
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const { state, toggleDishSelection } = useDishContext();
  const { selectedDishIds } = state;

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
  };

  const handleCancelEdit = () => {
    setEditingDish(null);
  };

  const handleSubmitEdit = (data: any) => {
    if (editingDish) {
      onEdit(editingDish.dish_id, data);
      setEditingDish(null);
    }
  };

  return (
    <div className="space-y-4">
      {dishes.length === 0 ? (
        <div className="bg-white rounded-xl p-6 text-center text-gray-500">
          还没有添加任何菜品，点击下方按钮开始添加吧！
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dishes.map(dish => (
            <div
              key={dish.dish_id}
              className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md ${state.isBatchMode ? 'cursor-pointer group' : ''} ${selectedDishIds.includes(dish.dish_id) ? 'ring-2 ring-orange-500 shadow-md' : ''}`}
              onClick={() => state.isBatchMode && toggleDishSelection(dish.dish_id)}
            >
              {dish.image_url && (
                <div className="h-48 overflow-hidden bg-gray-100">
                  <img
                    src={dish.image_url}
                    alt={dish.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-gray-900">{dish.name}</h3>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleEdit(dish)}
                      className="text-blue-500 hover:text-blue-700"
                      title="编辑"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => onDelete(dish.dish_id)}
                      className="text-red-500 hover:text-red-700"
                      title="删除"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {dish.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingDish && (
        <AddDishForm
          onEdit={handleSubmitEdit}
          initialData={editingDish}
          onCancel={handleCancelEdit}
          onAdd={() => {}}
        />
      )}
    </div>
  );
}
