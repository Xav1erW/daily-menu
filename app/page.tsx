'use client';

import React, { useState } from 'react';
import { useDishContext } from '../context/DishContext';
import { AddDishForm } from '../components/AddDishForm';
import { DishList } from '../components/DishList';
import { SYSTEM_TAGS } from '../types/dish';

export default function Home() {
  const { state, addDish, editDish, deleteDish, toggleTag, clearTags, getFilteredDishes, randomSelectDish, startSelection, stopSelection } = useDishContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showRandomFilter, setShowRandomFilter] = useState(false);
  
  // 获取所有已使用的标签
  const allTags = Array.from(new Set(state.dishes.flatMap(dish => dish.tags)));
  
  // 获取筛选后的菜品数量
  const filteredCount = getFilteredDishes().length;

  const handleAddDish = () => {
    setShowAddForm(true);
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
  };

  const handleStartSelection = () => {
    const filteredDishes = getFilteredDishes();
    if (filteredDishes.length === 0) return;

    startSelection();
    setIsSpinning(true);

    // 模拟随机选择动画，1.5秒后停止
    setTimeout(() => {
      const selected = randomSelectDish();
      stopSelection(selected);
      setIsSpinning(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* 标题 */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">今天吃什么？</h1>
          <p className="text-gray-500">极简记录，快乐随机，拒绝纠结。</p>
        </header>

        {/* 核心按钮 - 吃什么？ */}
        <section className="text-center mb-12">
          {/* 筛选按钮 */}
          <div className="flex justify-center items-center gap-4 mb-4">
            <button
              onClick={() => setShowRandomFilter(!showRandomFilter)}
              disabled={state.dishes.length === 0 || isSpinning}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                state.dishes.length === 0 || isSpinning
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {showRandomFilter ? '关闭筛选' : '筛选条件'}
              {state.selectedTags.length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-orange-500 text-white rounded-full text-xs">
                  {state.selectedTags.length}
                </span>
              )}
            </button>
          </div>
          
          {/* 随机按钮 */}
          <button
            onClick={handleStartSelection}
            disabled={state.dishes.length === 0 || isSpinning}
            className={`px-12 py-6 rounded-full text-2xl font-bold transition-all duration-300 ${
              state.dishes.length === 0 || isSpinning
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-orange-500 text-white hover:bg-orange-600 hover:shadow-xl transform hover:scale-105'
            } ${
              isSpinning ? 'animate-pulse' : ''
            }`}
          >
            {isSpinning ? '选择中...' : '吃什么？'}
          </button>
          
          {/* 筛选后的菜品数量 */}
          {state.dishes.length > 0 && !isSpinning && (
            <p className="mt-4 text-sm text-gray-500">
              从 {filteredCount} 个候选菜品中随机选择
              {filteredCount < state.dishes.length && (
                <span className="text-orange-500 font-medium ml-1">
                  (已筛选)
                </span>
              )}
            </p>
          )}
          
          {state.dishes.length === 0 && (
            <p className="mt-4 text-sm text-gray-500">
              还没有添加任何菜品，先添加一些菜品吧！
            </p>
          )}
          
          {/* 筛选面板 - 随机选择用 */}
          {showRandomFilter && state.dishes.length > 0 && (
            <div className="mt-6 bg-white rounded-xl p-6 shadow-md max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">选择筛选标签</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      state.selectedTags.includes(tag)
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {state.selectedTags.length > 0 && (
                <button
                  onClick={clearTags}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  清除筛选
                </button>
              )}
            </div>
          )}
        </section>

        {/* 结果展示卡片 - 弹出式 */}
        {state.selectedDish && !isSpinning && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-8 max-w-md w-full mx-auto transform transition-all duration-300 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">今天就吃这个！</h2>
              
              {state.selectedDish.image_url && (
                <div className="mb-6 rounded-lg overflow-hidden shadow-md">
                  <img
                    src={state.selectedDish.image_url}
                    alt={state.selectedDish.name}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}
              
              <h3 className="text-4xl font-bold text-orange-500 mb-4 text-center">
                {state.selectedDish.name}
              </h3>
              
              {state.selectedDish.tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                  {state.selectedDish.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              
              <div className="flex gap-4">
                <button
                  onClick={() => stopSelection(null)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  确认
                </button>
                <button
                  onClick={handleStartSelection}
                  className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  再选一次
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 菜品管理 */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-semibold text-gray-900">我的菜品库</h2>
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  showFilter
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {showFilter ? '关闭筛选' : '筛选'}
                {state.selectedTags.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-orange-500 text-white rounded-full text-xs">
                    {state.selectedTags.length}
                  </span>
                )}
              </button>
            </div>
            <button
              onClick={handleAddDish}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              + 添加菜品
            </button>
          </div>
          
          {/* 筛选面板 - 菜品库用 */}
          {showFilter && (
            <div className="bg-white rounded-xl p-6 shadow-md mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">选择筛选标签</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      state.selectedTags.includes(tag)
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {state.selectedTags.length > 0 && (
                <button
                  onClick={clearTags}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  清除筛选
                </button>
              )}
            </div>
          )}
          
          {/* 菜品列表 - 显示筛选后的结果 */}
          <DishList
            dishes={getFilteredDishes()}
            onEdit={editDish}
            onDelete={deleteDish}
          />
        </section>
      </div>

      {/* 添加菜品表单 */}
      {showAddForm && (
        <AddDishForm
          onAdd={addDish}
          onCancel={handleCancelAdd}
        />
      )}
    </div>
  );
}
