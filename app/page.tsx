'use client';

import React, { useState } from 'react';
import { useDishContext } from '../context/DishContext';
import { AddDishForm } from '../components/AddDishForm';
import { DishList } from '../components/DishList';
import { SYSTEM_TAGS } from '../types/dish';

export default function Home() {
  const { state, addDish, editDish, deleteDish, toggleTag, clearTags, getFilteredDishes, randomSelectDish, startSelection, stopSelection, toggleDishSelection, clearSelections, batchAddTags, toggleBatchMode, exitBatchMode } = useDishContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showRandomFilter, setShowRandomFilter] = useState(false);
  const [showBatchAction, setShowBatchAction] = useState(false);
  const [batchTags, setBatchTags] = useState<string[]>([]);
  const [newBatchTag, setNewBatchTag] = useState('');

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

  // 批量操作相关函数
  const handleAddBatchTag = () => {
    if (newBatchTag.trim() && !batchTags.includes(newBatchTag.trim())) {
      setBatchTags([...batchTags, newBatchTag.trim()]);
      setNewBatchTag('');
    }
  };

  const handleRemoveBatchTag = (tag: string) => {
    setBatchTags(batchTags.filter(t => t !== tag));
  };

  const handleBatchAddTags = async () => {
    if (state.selectedDishIds.length === 0 || batchTags.length === 0) return;
    
    await batchAddTags(state.selectedDishIds, batchTags);
    setShowBatchAction(false);
    setBatchTags([]);
    setNewBatchTag('');
  };

  return (
    <div
      className="min-h-screen bg-orange-50 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-500 dark:bg-orange-50"
      // 1. 【核心优化】使用 CSS Radial Gradient 创建微弱的波点背景，解决背景太空的问题
      style={{
        backgroundImage: 'radial-gradient(#fed7aa 1px, transparent 1px)',
        backgroundSize: '32px 32px'
      }}
    >
      {/* 2. 【核心优化】主容器卡片：将内容包裹在一个有阴影、圆角和模糊效果的白色卡片中 */}
      <main className="max-w-3xl mx-auto bg-white/60 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/60 p-6 sm:p-10 overflow-hidden relative ring-1 ring-white/50">

        {/* 装饰光晕：为了配合毛玻璃，加深一点内部光晕 */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-white/40 to-transparent pointer-events-none"></div>

        {/* 标题 */}
        <header className="text-center mb-10 mt-2 relative z-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 mb-3 tracking-tight flex justify-center items-center gap-3">
            <span>🍱</span> 今天吃什么？
          </h1>
          <p className="text-gray-500 font-medium">极简记录 · 快乐随机 · 拒绝纠结</p>
        </header>

        {/* 核心交互区 */}
        <section className="flex flex-col items-center mb-12 relative z-10">

          {/* 筛选开关 */}
          <div className="mb-6">
            <button
              onClick={() => setShowRandomFilter(!showRandomFilter)}
              disabled={state.dishes.length === 0 || isSpinning}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${state.dishes.length === 0 || isSpinning
                  ? 'bg-gray-100/50 text-gray-400 cursor-not-allowed'
                  : showRandomFilter
                    ? 'bg-orange-100/80 text-orange-700 ring-1 ring-orange-200'
                    : 'bg-white/50 text-gray-500 hover:bg-white/80 shadow-sm'
                }`}
            >
              <span className="text-lg">{showRandomFilter ? '🔽' : '⚙️'}</span>
              {showRandomFilter ? '收起筛选' : '随机范围筛选'}
              {state.selectedTags.length > 0 && (
                <span className="bg-orange-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-sm">
                  {state.selectedTags.length}
                </span>
              )}
            </button>
          </div>

          {/* 随机大按钮 */}
          <div className="relative group">
            <div className={`absolute -inset-1 bg-gradient-to-r from-orange-400 to-red-400 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${isSpinning ? 'animate-pulse opacity-60' : ''}`}></div>

            <button
              onClick={handleStartSelection}
              disabled={state.dishes.length === 0 || isSpinning}
              className={`relative w-48 h-48 rounded-full text-3xl font-black shadow-xl transition-all duration-300 flex flex-col items-center justify-center border-4 border-white/80
          ${state.dishes.length === 0 || isSpinning
                  ? 'bg-gray-200/80 text-gray-400 cursor-not-allowed grayscale'
                  : 'bg-gradient-to-br from-orange-400 to-orange-600 text-white hover:scale-105 active:scale-95'
                }`}
            >
              <span className="text-4xl mb-1">{isSpinning ? '🎲' : '🚀'}</span>
              <span className="tracking-widest">{isSpinning ? '...' : '开始'}</span>
            </button>
          </div>

          {/* 状态提示文字 */}
          <div className="mt-6 text-center h-6">
            {state.dishes.length === 0 ? (
              <p className="text-gray-400 text-sm">还没有菜品，快去添加几个吧！👇</p>
            ) : !isSpinning && (
              <p className="text-sm text-gray-600 bg-white/40 px-4 py-1 rounded-full inline-block border border-white/50 backdrop-blur-sm">
                准备从 <span className="font-bold text-gray-800 mx-1">{filteredCount}</span> 个美味中选择
              </p>
            )}
          </div>

          {/* 随机筛选面板 (嵌入式，增加半透明感) */}
          {showRandomFilter && state.dishes.length > 0 && (
            <div className="mt-6 w-full bg-white/40 backdrop-blur-md rounded-xl p-6 border border-white/60 animate-fadeIn shadow-inner">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">限定标签范围</h3>
                {state.selectedTags.length > 0 && (
                  <button onClick={clearTags} className="text-xs text-orange-600 hover:text-orange-800 font-medium">清除全部</button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all shadow-sm border ${state.selectedTags.includes(tag)
                        ? 'bg-orange-500 text-white border-orange-600 shadow-orange-200'
                        : 'bg-white/70 text-gray-600 border-white/50 hover:bg-white hover:text-orange-500'
                      }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <hr className="border-gray-200/50 mb-8" />

        {/* 菜品库管理区 */}
        <section className="relative z-10">
          {/* 批量操作控制栏 - 只在批量模式下显示 */}
          {state.isBatchMode && (
            <div className="mb-6 bg-orange-50/80 border border-orange-200 rounded-xl p-4 animate-fadeIn">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-orange-600 font-semibold">已选择 {state.selectedDishIds.length} 个菜品</span>
                  <button
                    onClick={clearSelections}
                    className="text-orange-500 hover:text-orange-700 text-sm font-medium"
                  >
                    取消选择
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowBatchAction(true)}
                    disabled={state.selectedDishIds.length === 0}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-colors text-sm font-medium ${state.selectedDishIds.length === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-orange-500 text-white hover:bg-orange-600'}`}
                  >
                    <span>+</span> 添加属性
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                📚 我的菜单
                <button
                  onClick={toggleBatchMode}
                  className={`ml-2 px-3 py-1 text-sm rounded-full transition-all ${state.isBatchMode
                    ? 'bg-orange-500 text-white font-semibold'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {state.isBatchMode ? '退出多选' : '多选'}
                </button>
              </h2>
              <p className="text-xs text-gray-500 mt-1">管理你的专属美食库</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`p-2 rounded-lg transition-colors border border-transparent ${showFilter
                    ? 'bg-orange-100/80 text-orange-600 border-orange-200'
                    : 'bg-gray-100/50 text-gray-500 hover:bg-gray-100'}`}
                title="筛选列表"
              >
                🔍
              </button>
              <button
                onClick={handleAddDish}
                className="flex items-center gap-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl text-sm font-medium"
              >
                <span>+</span> 添加菜品
              </button>
            </div>
          </div>

          {/* 列表筛选面板 */}
          {showFilter && (
            <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/60 animate-fadeIn">
              <div className="flex flex-wrap gap-2">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${state.selectedTags.includes(tag)
                        ? 'bg-gray-800 text-white'
                        : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 菜品列表组件 - 列表背景也调为半透明 */}
          <div className="bg-white/30 rounded-2xl p-2 min-h-[200px] border border-white/40 shadow-inner">
            {state.dishes.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                <div className="text-4xl mb-2">🍽️</div>
                <p>空空如也</p>
              </div>
            ) : (
              <DishList
                dishes={getFilteredDishes()}
                onEdit={editDish}
                onDelete={deleteDish}
              />
            )}
          </div>
        </section>
      </main>

      <footer className="text-center mt-12 pb-4 text-gray-400 text-sm relative z-10">
        <p>© 2025 今天吃什么 · Enjoy your meal 🌮</p>
      </footer>

      {/* 弹窗部分 (AddDishForm) 保持不变 */}
      {showAddForm && (
        <AddDishForm
          onAdd={addDish}
          onCancel={handleCancelAdd}
        />
      )}

      {/* 批量添加属性弹窗 */}
      {showBatchAction && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-1 shadow-2xl max-w-md w-full mx-auto transform transition-all animate-bounce-in ring-1 ring-white/50">
            <div className="bg-white/50 rounded-[1.4rem] p-6 border border-white/50 animate-fadeIn-up">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-black text-gray-900">批量添加属性</h2>
                <p className="text-gray-500 mt-1">为 {state.selectedDishIds.length} 个选中菜品添加属性</p>
              </div>

              {/* 添加属性输入框 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">添加属性</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBatchTag}
                    onChange={(e) => setNewBatchTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddBatchTag()}
                    placeholder="输入属性名称"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleAddBatchTag}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    添加
                  </button>
                </div>
              </div>

              {/* 已添加的属性列表 */}
              {batchTags.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">即将添加的属性</label>
                  <div className="flex flex-wrap gap-2">
                    {batchTags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-sm"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveBatchTag(tag)}
                          className="text-orange-500 hover:text-orange-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowBatchAction(false)}
                  className="col-span-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchAddTags}
                  disabled={batchTags.length === 0}
                  className={`col-span-1 py-3 rounded-xl font-bold transition-colors ${batchTags.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-200'
                  }`}
                >
                  确认添加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 结果展示卡片 - 弹出式 */}
      {state.selectedDish && !isSpinning && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-1 shadow-2xl max-w-sm w-full mx-auto transform transition-all animate-bounce-in ring-1 ring-white/50">
            <div className="bg-white/50 rounded-[1.4rem] p-6 border border-white/50 animate-fadeIn-up">
              {/* ...弹窗内容保持不变... */}
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-xs font-bold rounded-full uppercase tracking-wide">Winner</span>
                <h2 className="text-2xl font-black text-gray-900 mt-2">就决定是它了！</h2>
              </div>

              {state.selectedDish.image_url ? (
                <div className="mb-6 rounded-2xl overflow-hidden shadow-lg border-4 border-white ring-1 ring-gray-100 rotate-1 hover:rotate-0 transition-transform">
                  <img
                    src={state.selectedDish.image_url}
                    alt={state.selectedDish.name}
                    className="w-full h-48 object-cover"
                  />
                </div>
              ) : (
                <div className="mb-6 h-32 bg-orange-50/50 rounded-2xl flex items-center justify-center text-6xl border border-orange-100">
                  🥘
                </div>
              )}

              <h3 className="text-3xl font-extrabold text-gray-800 mb-2 text-center">
                {state.selectedDish.name}
              </h3>

              <div className="flex justify-center gap-2 mb-8">
                {state.selectedDish.tags.map(tag => (
                  <span key={tag} className="text-xs text-gray-500 bg-gray-100/80 px-2 py-1 rounded">#{tag}</span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => stopSelection(null)}
                  className="col-span-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  去吃！
                </button>
                <button
                  onClick={handleStartSelection}
                  className="col-span-1 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 shadow-lg shadow-orange-200 transition-colors"
                >
                  换一个
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
