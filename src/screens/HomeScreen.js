// App.js - Fixed Version
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar 
} from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three'; // ✅ Import from main package
import FPSMonitor from './Components/FPSMonitor';

export default function GPUBenchmarkApp() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentFPS, setCurrentFPS] = useState(0);
  const [testPhase, setTestPhase] = useState('idle'); // idle, triangle, texture, particle
  
  const glRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const testObjectsRef = useRef([]);
  
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(0);
  const animationRef = useRef(null);
  const testStartTimeRef = useRef(0);
  
  const onContextCreate = async (gl) => {
    glRef.current = gl;
    
    try {
      // Setup Three.js scene WITHOUT DOM dependencies
      rendererRef.current = new Renderer({ gl });
      rendererRef.current.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      
      sceneRef.current = new THREE.Scene();
      cameraRef.current = new THREE.PerspectiveCamera(
        75, 
        gl.drawingBufferWidth / gl.drawingBufferHeight, 
        0.1, 
        1000
      );
      cameraRef.current.position.z = 10;
      
      // Add basic lighting (no DOM dependencies)
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      sceneRef.current.add(ambientLight);
      
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(1, 1, 1);
      sceneRef.current.add(directionalLight);
      
      console.log('Three.js scene created successfully');
      
    } catch (error) {
      console.error('Error creating Three.js scene:', error);
    }
  };

  // Create test objects without DOM dependencies
  const createTriangleTest = () => {
    if (!sceneRef.current) return;
    
    // Clear previous objects
    testObjectsRef.current.forEach(obj => sceneRef.current.remove(obj));
    testObjectsRef.current = [];
    
    // Create multiple triangles
    const triangleCount = 1000;
    for (let i = 0; i < triangleCount; i++) {
      const geometry = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        Math.random() - 0.5, Math.random() - 0.5, 0,
        Math.random() - 0.5, Math.random() - 0.5, 0,
        Math.random() - 0.5, Math.random() - 0.5, 0
      ]);
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      
      const material = new THREE.MeshBasicMaterial({ 
        color: new THREE.Color(Math.random(), Math.random(), Math.random()),
        transparent: true,
        opacity: 0.7
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 10
      );
      
      sceneRef.current.add(mesh);
      testObjectsRef.current.push(mesh);
    }
  };

  const createTextureTest = () => {
    if (!sceneRef.current) return;
    
    // Clear previous objects
    testObjectsRef.current.forEach(obj => sceneRef.current.remove(obj));
    testObjectsRef.current = [];
    
    // Create simple geometry with basic material (no texture loading)
    const geometry = new THREE.IcosahedronGeometry(3, 2);
    const material = new THREE.MeshPhongMaterial({
      color: 0x00aaff,
      shininess: 100,
      specular: 0x444444
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    sceneRef.current.add(mesh);
    testObjectsRef.current.push(mesh);
    
    // Add some rotating cubes around it
    for (let i = 0; i < 20; i++) {
      const cubeGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
      const cubeMaterial = new THREE.MeshLambertMaterial({
        color: new THREE.Color(Math.random(), Math.random(), Math.random())
      });
      
      const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
      cube.position.set(
        Math.sin(i * 0.314) * 5,
        Math.cos(i * 0.314) * 5,
        (Math.random() - 0.5) * 4
      );
      
      sceneRef.current.add(cube);
      testObjectsRef.current.push(cube);
    }
  };

  const createParticleTest = () => {
    if (!sceneRef.current) return;
    
    // Clear previous objects
    testObjectsRef.current.forEach(obj => sceneRef.current.remove(obj));
    testObjectsRef.current = [];
    
    // Create particle system
    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 20;
      positions[i + 2] = (Math.random() - 0.5) * 20;
      
      colors[i] = Math.random();
      colors[i + 1] = Math.random();
      colors[i + 2] = Math.random();
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    });
    
    const particles = new THREE.Points(geometry, material);
    sceneRef.current.add(particles);
    testObjectsRef.current.push(particles);
  };

  const calculateFPS = (currentTime) => {
    if (lastTimeRef.current === 0) {
      lastTimeRef.current = currentTime;
      return 0;
    }
    
    const delta = currentTime - lastTimeRef.current;
    lastTimeRef.current = currentTime;
    
    if (delta > 0) {
      return Math.round(1000 / delta);
    }
    return 0;
  };

  const updateTestPhase = (elapsedTime) => {
    // Change test phase every 5 seconds
    const phaseTime = Math.floor(elapsedTime / 5000) % 3;
    
    switch (phaseTime) {
      case 0:
        if (testPhase !== 'triangle') {
          setTestPhase('triangle');
          createTriangleTest();
        }
        break;
      case 1:
        if (testPhase !== 'texture') {
          setTestPhase('texture');
          createTextureTest();
        }
        break;
      case 2:
        if (testPhase !== 'particle') {
          setTestPhase('particle');
          createParticleTest();
        }
        break;
    }
  };

  const animateTestObjects = (elapsedTime) => {
    testObjectsRef.current.forEach((obj, index) => {
      if (obj.type === 'Points') {
        // Animate particles
        const positions = obj.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i] += Math.sin(elapsedTime * 0.001 + i) * 0.02;
          positions[i + 1] += Math.cos(elapsedTime * 0.001 + i) * 0.02;
        }
        obj.geometry.attributes.position.needsUpdate = true;
      } else {
        // Animate other objects
        obj.rotation.x += 0.01;
        obj.rotation.y += 0.01;
        obj.position.y = Math.sin(elapsedTime * 0.001 + index) * 2;
      }
    });
  };

  const renderScene = (timestamp) => {
    if (!isRunning || !glRef.current || !rendererRef.current || !sceneRef.current || !cameraRef.current) {
      return;
    }
    
    // Calculate FPS
    const fps = calculateFPS(timestamp);
    if (fps > 0) {
      setCurrentFPS(fps);
    }
    
    // Calculate elapsed time
    const elapsedTime = timestamp - testStartTimeRef.current;
    
    // Update test phase
    updateTestPhase(elapsedTime);
    
    // Animate objects
    animateTestObjects(elapsedTime);
    
    // Render the scene
    try {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      glRef.current.endFrameEXP();
    } catch (error) {
      console.error('Render error:', error);
      stopTest();
    }
    
    // Continue animation loop
    frameCountRef.current++;
    animationRef.current = requestAnimationFrame(renderScene);
  };

  const startTest = () => {
    if (isRunning || !glRef.current) return;
    
    console.log('Starting benchmark test...');
    
    setIsRunning(true);
    setCurrentFPS(0);
    setTestPhase('triangle');
    lastTimeRef.current = 0;
    frameCountRef.current = 0;
    testStartTimeRef.current = performance.now();
    
    // Start with triangle test
    createTriangleTest();
    
    // Start animation loop
    animationRef.current = requestAnimationFrame(renderScene);
    
    console.log('Test started successfully');
  };

  const stopTest = () => {
    console.log('Stopping test...');
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    
    setIsRunning(false);
    setTestPhase('idle');
    
    // Clear test objects
    if (sceneRef.current && testObjectsRef.current.length > 0) {
      testObjectsRef.current.forEach(obj => sceneRef.current.remove(obj));
      testObjectsRef.current = [];
    }
    
    console.log('Test stopped');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const getTestDescription = () => {
    switch (testPhase) {
      case 'triangle': return 'Triangle Throughput Test (1000 triangles)';
      case 'texture': return 'Geometry & Lighting Test (Complex shapes)';
      case 'particle': return 'Particle System Test (2000 particles)';
      default: return 'Ready to start benchmark';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.appTitle}>GPU Benchmark Pro</Text>
        <Text style={styles.appSubtitle}>React Native 3D Performance Test</Text>
      </View>
      
      <GLView 
        style={styles.glView} 
        onContextCreate={onContextCreate}
      />
      
      <View style={styles.testInfo}>
        <Text style={styles.testDescription}>{getTestDescription()}</Text>
        <Text style={styles.testPhase}>Phase: {testPhase.toUpperCase()}</Text>
      </View>
      
      <View style={styles.controls}>
        <TouchableOpacity 
          style={[styles.button, isRunning ? styles.stopButton : styles.startButton]}
          onPress={isRunning ? stopTest : startTest}
          disabled={!glRef.current}
        >
          <Text style={styles.buttonText}>
            {isRunning ? 'STOP BENCHMARK' : 'START BENCHMARK'}
          </Text>
        </TouchableOpacity>
        
        <Text style={styles.instructions}>
          {isRunning 
            ? 'Test runs automatically through 3 phases (15 seconds total)' 
            : 'Make sure device is cool and close other apps for accurate results'
          }
        </Text>
      </View>
      
      <FPSMonitor 
        currentFPS={currentFPS}
        isRunning={isRunning}
        showHistory={true}
        maxHistoryLength={120}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
  },
  appTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  appSubtitle: {
    color: '#64B5F6',
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  glView: {
    flex: 1,
    backgroundColor: '#000011',
  },
  testInfo: {
    backgroundColor: 'rgba(30, 30, 60, 0.8)',
    padding: 12,
    alignItems: 'center',
  },
  testDescription: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  testPhase: {
    color: '#90CAF9',
    fontSize: 12,
    fontWeight: 'bold',
  },
  controls: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    marginBottom: 12,
    minWidth: 200,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  startButton: {
    backgroundColor: '#00C853',
  },
  stopButton: {
    backgroundColor: '#FF3D00',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  instructions: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});