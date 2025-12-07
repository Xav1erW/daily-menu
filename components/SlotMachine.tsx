'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Dish } from '../types/dish';

interface SlotMachineProps {
  dishes: Dish[];
  isSpinning: boolean;
  selectedDish: Dish | null;
  onSpinComplete?: () => void;
}

export function SlotMachine({ dishes, isSpinning, selectedDish, onSpinComplete }: SlotMachineProps) {
  const [displayedDish, setDisplayedDish] = useState<string>('');
  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isSpinning) {
      startTimeRef.current = Date.now();
      let spinCount = 0;

      // 开始快速滚动
      spinIntervalRef.current = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * dishes.length);
        setDisplayedDish(dishes[randomIndex].name);
        spinCount++;
      }, 50); // 初始快速滚动（50ms间隔）

      // 1.5秒后停止
      const stopTime = setTimeout(() => {
        if (spinIntervalRef.current) {
          clearInterval(spinIntervalRef.current);
          spinIntervalRef.current = null;
        }

        // 停止时显示选中的菜品
        if (selectedDish) {
          setDisplayedDish(selectedDish.name);
        }

        if (onSpinComplete) {
          onSpinComplete();
        }
      }, 1500);

      return () => {
        if (spinIntervalRef.current) {
          clearInterval(spinIntervalRef.current);
        }
        clearTimeout(stopTime);
      };
    } else {
      // 非滚动状态下显示选中的菜品
      if (selectedDish) {
        setDisplayedDish(selectedDish.name);
      } else {
        setDisplayedDish('');
      }
    }
  }, [isSpinning, dishes, selectedDish, onSpinComplete]);

  return (
    <div className="flex justify-center items-center h-32">
      <div className="relative w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center overflow-hidden">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            <span className={`transition-all duration-300 ${
              isSpinning
                ? 'animate-pulse text-orange-500'
                : 'text-orange-500'
            }`}>
              {displayedDish || '点击开始'}
            </span>
          </h2>
          {isSpinning && (
            <div className="mt-4 flex justify-center gap-2">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* 装饰性的老虎机边框效果 */}
        <div className="absolute -top-2 -left-2 w-full h-full border-4 border-orange-500 rounded-xl pointer-events-none opacity-30"></div>
        <div className="absolute -bottom-2 -right-2 w-full h-full border-4 border-orange-500 rounded-xl pointer-events-none opacity-30"></div>
      </div>
    </div>
  );
}
