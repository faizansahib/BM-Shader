import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const FPSMonitor = ({ 
  currentFPS = 0, 
  isRunning = false,
  showHistory = true,
  maxHistoryLength = 60 
}) => {
  const [fpsHistory, setFpsHistory] = useState([]);
  const [fpsStats, setFpsStats] = useState({
    min: 0,
    max: 0,
    avg: 0,
    frameCount: 0
  });
  const frameTimesRef = useRef([]);
  const lastTimeRef = useRef(performance.now());
  const frameCountRef = useRef(0);
  const animationFrameRef = useRef(null);

  // Function to calculate FPS internally (if not provided via props)
  const calculateFPS = () => {
    const now = performance.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;
    
    if (delta > 0) {
      const fps = Math.round(1000 / delta);
      return fps;
    }
    return 0;
  };

  // Update FPS history and statistics
  const updateFPS = (fps) => {
    // Add to history
    setFpsHistory(prev => {
      const newHistory = [...prev, fps];
      if (newHistory.length > maxHistoryLength) {
        newHistory.shift(); // Remove oldest entry
      }
      return newHistory;
    });

    // Update statistics
    setFpsStats(prev => {
      const newCount = prev.frameCount + 1;
      const newMin = prev.frameCount === 0 ? fps : Math.min(prev.min, fps);
      const newMax = prev.frameCount === 0 ? fps : Math.max(prev.max, fps);
      const newAvg = Math.round((prev.avg * prev.frameCount + fps) / newCount);
      
      return {
        min: newMin,
        max: newMax,
        avg: newAvg,
        frameCount: newCount
      };
    });
  };

  // Start FPS monitoring
  const startMonitoring = () => {
    if (animationFrameRef.current) return;
    
    const monitor = () => {
      const fps = calculateFPS();
      updateFPS(fps);
      animationFrameRef.current = requestAnimationFrame(monitor);
    };
    
    lastTimeRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(monitor);
  };

  // Stop FPS monitoring
  const stopMonitoring = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  // Reset all FPS data
  const resetMonitoring = () => {
    stopMonitoring();
    setFpsHistory([]);
    setFpsStats({
      min: 0,
      max: 0,
      avg: 0,
      frameCount: 0
    });
    frameTimesRef.current = [];
    frameCountRef.current = 0;
  };

  // Automatically start/stop based on isRunning prop
  useEffect(() => {
    if (isRunning) {
      startMonitoring();
    } else {
      stopMonitoring();
    }
    
    return () => {
      stopMonitoring();
    };
  }, [isRunning]);

  // Update with external FPS value if provided
  useEffect(() => {
    if (currentFPS > 0 && isRunning) {
      updateFPS(currentFPS);
    }
  }, [currentFPS]);

  // Determine performance rating
  const getPerformanceRating = (fps) => {
    if (fps >= 55) return { text: 'Excellent', color: '#4CAF50' };
    if (fps >= 45) return { text: 'Great', color: '#8BC34A' };
    if (fps >= 30) return { text: 'Good', color: '#FFC107' };
    if (fps >= 20) return { text: 'Fair', color: '#FF9800' };
    return { text: 'Poor', color: '#F44336' };
  };

  const currentRating = getPerformanceRating(currentFPS || fpsStats.avg);
  const historyToShow = showHistory ? fpsHistory : [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>FPS Monitor</Text>
        <View style={[styles.statusIndicator, { backgroundColor: currentRating.color }]} />
      </View>
      
      <View style={styles.mainDisplay}>
        <Text style={styles.fpsValue}>{currentFPS || fpsStats.avg}</Text>
        <Text style={styles.fpsLabel}>FPS</Text>
        <Text style={[styles.ratingText, { color: currentRating.color }]}>
          {currentRating.text}
        </Text>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>MIN</Text>
          <Text style={styles.statValue}>{fpsStats.min}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>AVG</Text>
          <Text style={styles.statValue}>{fpsStats.avg}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>MAX</Text>
          <Text style={styles.statValue}>{fpsStats.max}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>FRAMES</Text>
          <Text style={styles.statValue}>{fpsStats.frameCount}</Text>
        </View>
      </View>
      
      {showHistory && fpsHistory.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Recent History (Last {fpsHistory.length} frames)</Text>
          <View style={styles.historyGraph}>
            {historyToShow.map((fps, index) => {
              const heightPercent = Math.min(100, (fps / 60) * 100);
              const barColor = getPerformanceRating(fps).color;
              
              return (
                <View 
                  key={index} 
                  style={[
                    styles.historyBar, 
                    { 
                      height: `${heightPercent}%`,
                      backgroundColor: barColor,
                      opacity: 0.7 + (index / fpsHistory.length) * 0.3
                    }
                  ]} 
                />
              );
            })}
          </View>
        </View>
      )}
      
      <View style={styles.controls}>
        <Text style={styles.statusText}>
          Status: {isRunning ? 'Monitoring...' : 'Paused'}
        </Text>
        {!isRunning && fpsStats.frameCount > 0 && (
          <Text style={styles.resetHint}>
            Tap test to start new measurement
          </Text>
        )}
      </View>
    </View>
  );
};

// Alternative: Simple FPS Monitor (minimal version)
export const SimpleFPSMonitor = ({ currentFPS }) => {
  const rating = getPerformanceRating(currentFPS);
  
  return (
    <View style={simpleStyles.container}>
      <Text style={simpleStyles.fpsText}>
        {currentFPS} <Text style={simpleStyles.fpsLabel}>FPS</Text>
      </Text>
      <View style={[simpleStyles.indicator, { backgroundColor: rating.color }]} />
      <Text style={[simpleStyles.rating, { color: rating.color }]}>
        {rating.text}
      </Text>
    </View>
  );
};

// Helper function (also exported for use elsewhere)
export const getPerformanceRating = (fps) => {
  if (!fps || fps <= 0) return { text: 'N/A', color: '#9E9E9E' };
  if (fps >= 55) return { text: 'Excellent', color: '#4CAF50' };
  if (fps >= 45) return { text: 'Great', color: '#8BC34A' };
  if (fps >= 30) return { text: 'Good', color: '#FFC107' };
  if (fps >= 20) return { text: 'Fair', color: '#FF9800' };
  return { text: 'Poor', color: '#F44336' };
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(30, 30, 40, 0.85)',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  mainDisplay: {
    alignItems: 'center',
    marginVertical: 16,
  },
  fpsValue: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: 'bold',
  },
  fpsLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: -8,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  historyContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  historyTitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginBottom: 8,
  },
  historyGraph: {
    flexDirection: 'row',
    height: 60,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  historyBar: {
    flex: 1,
    marginHorizontal: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    minHeight: 2,
  },
  controls: {
    marginTop: 16,
    alignItems: 'center',
  },
  statusText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  resetHint: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
});

const simpleStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 10,
  },
  fpsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  fpsLabel: {
    fontSize: 12,
    fontWeight: 'normal',
    opacity: 0.8,
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default FPSMonitor;