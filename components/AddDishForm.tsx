'use client';

import React, { useState } from 'react';
import { Dish, DishFormData, SYSTEM_TAGS } from '../types/dish';

interface AddDishFormProps {
  onAdd: (dish: DishFormData) => void;
  onEdit?: (dish: DishFormData) => void;
  initialData?: Dish;
  onCancel: () => void;
}

export function AddDishForm({ onAdd, onEdit, initialData, onCancel }: AddDishFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');
  const [selectedTags, setSelectedTags] = useState<string[]>(initialData?.tags || []);
  const [customTag, setCustomTag] = useState('');

  const isEditMode = !!onEdit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const dishData: DishFormData = {
      name: name.trim(),
      image_url: imageUrl.trim() || undefined,
      tags: selectedTags,
    };

    if (isEditMode) {
      onEdit(dishData);
    } else {
      onAdd(dishData);
    }

    // 重置表单
    setName('');
    setImageUrl('');
    setSelectedTags([]);
    setCustomTag('');
    onCancel();
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const trimmedTag = customTag.trim();
    if (trimmedTag && !selectedTags.includes(trimmedTag)) {
      setSelectedTags(prev => [...prev, trimmedTag]);
      setCustomTag('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-bounce-in">
        <div className="bg-orange-500 text-white p-4">
          <h2 className="text-xl font-bold">{isEditMode ? '编辑菜品' : '添加菜品'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* 菜品名称 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              菜品名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：宫保鸡丁"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors text-gray-700"
              required
            />
          </div>

          {/* 菜品图片 */}
          <div>
            <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
              图片链接（可选）
            </label>
            <input
              type="url"
              id="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors text-gray-700"
            />
          </div>

          {/* 标签选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              标签
            </label>
            
            {/* 系统预设标签 */}
            <div className="flex flex-wrap gap-2 mb-4">
              {SYSTEM_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors text-gray-700 ${
                    selectedTags.includes(tag)
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* 自定义标签 */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="添加自定义标签"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors"
                onKeyPress={(e) => e.key === 'Enter' && addCustomTag()}
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors whitespace-nowrap"
              >
                添加
              </button>
            </div>

            {/* 已选标签 */}
            {selectedTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedTags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="ml-1 text-orange-600 hover:text-orange-800"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 按钮组 */}
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              {isEditMode ? '保存' : '添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
