// App.js - Fixed with visible rendering
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar,
  Dimensions
} from 'react-native';
import { GLView } from 'expo-gl';
import * as THREE from 'three';
import { Renderer } from 'expo-three';

export default function VolumeShaderBenchmarkApp() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentFPS, setCurrentFPS] = useState(0);
  const [shaderQuality, setShaderQuality] = useState('medium');
  const [gpuLoad, setGpuLoad] = useState(0);
  const [isGLReady, setIsGLReady] = useState(false);
  const [debugInfo, setDebugInfo] = useState('Initializing...');
  
  const glRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const shaderMaterialRef = useRef(null);
  const meshRef = useRef(null);
  
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(0);
  const animationRef = useRef(null);
  const startTimeRef = useRef(0);
  
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  // Simplified but effective shader for visibility
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    precision highp float;
    
    uniform float iTime;
    uniform vec2 iResolution;
    uniform float iSteps;
    uniform float iIntensity;
    
    varying vec2 vUv;
    
    void main() {
      // Normalized pixel coordinates with aspect ratio correction
      vec2 uv = vUv;
      
      // Create animated gradient background first to verify rendering
      vec3 color;
      
      // Time-based animation
      float time = iTime;
      
      // Create animated gradient
      float gradient = uv.x * 0.5 + uv.y * 0.5 + sin(time) * 0.1;
      
      // Add moving circles
      vec2 center1 = vec2(0.5 + sin(time * 0.7) * 0.3, 0.5 + cos(time * 0.5) * 0.3);
      vec2 center2 = vec2(0.5 + cos(time * 0.3) * 0.4, 0.5 + sin(time * 0.7) * 0.4);
      
      float circle1 = length(uv - center1);
      float circle2 = length(uv - center2);
      
      // Base gradient color (blue to purple)
      color = mix(
        vec3(0.1, 0.2, 0.8), 
        vec3(0.6, 0.1, 0.9), 
        gradient
      );
      
      // Add animated circles
      color += vec3(0.5, 0.8, 1.0) * (0.2 * sin(circle1 * 20.0 - time * 3.0) + 0.2);
      color += vec3(1.0, 0.5, 0.8) * (0.2 * sin(circle2 * 15.0 + time * 2.0) + 0.2);
      
      // Add pulsing effect
      float pulse = sin(time * 2.0) * 0.1 + 0.9;
      color *= pulse;
      
      // Add grid for visibility
      float grid = 0.0;
      grid += step(0.99, mod(uv.x * 20.0, 1.0));
      grid += step(0.99, mod(uv.y * 20.0, 1.0));
      color += vec3(1.0, 1.0, 1.0) * grid * 0.3;
      
      // Vignette effect
      float vignette = 1.0 - smoothstep(0.0, 0.7, length(uv - 0.5));
      color *= vignette;
      
      // Apply intensity
      color *= iIntensity;
      
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const onContextCreate = async (gl) => {
    console.log('🔄 Creating WebGL context...');
    glRef.current = gl;
    
    try {
      const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
      
      setDebugInfo(`Creating renderer: ${width}x${height}`);
      
      // 1. Create renderer FIRST
      rendererRef.current = new Renderer({ gl });
      rendererRef.current.setSize(width, height);
      rendererRef.current.setClearColor(0x000011); // Dark blue background
      rendererRef.current.setPixelRatio(1);
      
      console.log('✅ Renderer created:', rendererRef.current);
      
      // 2. Create scene
      sceneRef.current = new THREE.Scene();
      
      // 3. Create camera - MUST be PerspectiveCamera for proper rendering
      cameraRef.current = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      cameraRef.current.position.z = 1;
      cameraRef.current.lookAt(0, 0, 0);
      
      // 4. Create geometry - Full screen quad
      const geometry = new THREE.PlaneGeometry(2, 2);
      
      // 5. Create shader material
      shaderMaterialRef.current = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          iTime: { value: 0.0 },
          iResolution: { value: new THREE.Vector2(width, height) },
          iSteps: { value: 64.0 },
          iIntensity: { value: 1.0 }
        }
      });
      
      // 6. Create mesh
      meshRef.current = new THREE.Mesh(geometry, shaderMaterialRef.current);
      sceneRef.current.add(meshRef.current);
      
      // 7. Add a basic test light to ensure visibility
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
      sceneRef.current.add(ambientLight);
      
      console.log('✅ Scene setup complete:', {
        scene: !!sceneRef.current,
        camera: !!cameraRef.current,
        mesh: !!meshRef.current,
        material: !!shaderMaterialRef.current
      });
      
      setDebugInfo('Ready to render');
      setIsGLReady(true);
      
      // 8. IMMEDIATELY render one frame to verify
      setTimeout(() => {
        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          console.log('🖼️ Attempting initial render...');
          try {
            rendererRef.current.render(sceneRef.current, cameraRef.current);
            gl.endFrameEXP();
            console.log('✅ Initial frame rendered successfully');
            setDebugInfo('First frame rendered');
          } catch (error) {
            console.error('❌ Initial render failed:', error);
            setDebugInfo(`Render error: ${error.message}`);
          }
        }
      }, 100);
      
    } catch (error) {
      console.error('❌ Error in onContextCreate:', error);
      setDebugInfo(`Error: ${error.message}`);
      setIsGLReady(false);
    }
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

  const updateShaderQuality = (quality) => {
    if (!shaderMaterialRef.current) return;
    
    const uniforms = shaderMaterialRef.current.uniforms;
    
    switch(quality) {
      case 'low':
        uniforms.iSteps.value = 32.0;
        uniforms.iIntensity.value = 0.8;
        break;
      case 'medium':
        uniforms.iSteps.value = 64.0;
        uniforms.iIntensity.value = 1.0;
        break;
      case 'high':
        uniforms.iSteps.value = 96.0;
        uniforms.iIntensity.value = 1.2;
        break;
      case 'ultra':
        uniforms.iSteps.value = 128.0;
        uniforms.iIntensity.value = 1.5;
        break;
    }
    
    setShaderQuality(quality);
  };

  const renderScene = (timestamp) => {
    // if (!isRunning || !glRef.current || !rendererRef.current || !sceneRef.current) {
    //   console.log('❌ Cannot render:', {
    //     isRunning,
    //     gl: !!glRef.current,
    //     renderer: !!rendererRef.current,
    //     scene: !!sceneRef.current,
    //     camera: !!cameraRef.current
    //   });
    //   return;
    // }
    
    // Calculate FPS
    const fps = calculateFPS(timestamp);
    if (fps > 0) {
      setCurrentFPS(fps);
      
      // Calculate GPU load
      const targetFPS = 60;
      const load = Math.min(100, Math.round((1 - fps / targetFPS) * 100));
      setGpuLoad(load > 0 ? load : 0);
    }
    
    // Update shader time
    if (shaderMaterialRef.current) {
      const elapsedTime = (timestamp - startTimeRef.current) / 1000;
      shaderMaterialRef.current.uniforms.iTime.value = elapsedTime;
    }
    
    // Animate mesh rotation for visual feedback
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(timestamp * 0.001) * 0.1;
    }
    
    // Render
    try {
      frameCountRef.current++;
      
      // Clear and render
      glRef.current.clearColor(0.0, 0.0, 0.1, 1.0);
      glRef.current.clear(glRef.current.COLOR_BUFFER_BIT | glRef.current.DEPTH_BUFFER_BIT);
      
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      
      // End frame - CRITICAL for ExpoGL
      glRef.current.endFrameEXP();
      
      if (frameCountRef.current % 60 === 0) {
        console.log(`🔄 Frame ${frameCountRef.current} rendered, FPS: ${fps}`);
      }
      
    } catch (error) {
      console.error('❌ Render frame error:', error);
      setDebugInfo(`Render error: ${error.message}`);
      stopTest();
    }
    
    // Continue loop
    animationRef.current = requestAnimationFrame(renderScene);
  };

  const startTest = () => {
    if (isRunning) {
      console.log('Test already running');
      return;
    }
    
    if (!glRef.current || !isGLReady) {
      console.log('GL not ready:', { 
        glRef: !!glRef.current, 
        isGLReady,
        renderer: !!rendererRef.current,
        scene: !!sceneRef.current,
        camera: !!cameraRef.current,
        mesh: !!meshRef.current
      });
      setDebugInfo('GL context not ready');
      return;
    }
    
    console.log('🚀 Starting benchmark...');
    setDebugInfo('Starting benchmark...');
    
    setIsRunning(true);
    setCurrentFPS(0);
    setGpuLoad(0);
    lastTimeRef.current = 0;
    frameCountRef.current = 0;
    startTimeRef.current = performance.now();
    
    // Set quality
    updateShaderQuality(shaderQuality);
    
    // Start render loop
    animationRef.current = requestAnimationFrame(renderScene);
    
    console.log('✅ Benchmark started');
    setDebugInfo('Benchmark running...');
  };

  const stopTest = () => {
    console.log('🛑 Stopping benchmark...');
    setDebugInfo('Stopping...');
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    
    setIsRunning(false);
    setDebugInfo('Benchmark stopped');
  };

  const getPerformanceRating = () => {
    if (!isRunning || currentFPS === 0) return 'N/A';
    
    if (currentFPS >= 60) return 'Excellent';
    if (currentFPS >= 45) return 'Great';
    if (currentFPS >= 30) return 'Good';
    if (currentFPS >= 20) return 'Fair';
    return 'Poor';
  };

  const getGpuLoadColor = () => {
    if (gpuLoad < 50) return '#00C853';
    if (gpuLoad < 75) return '#FFC107';
    return '#FF3D00';
  };

  // Test rendering on mount
  useEffect(() => {
    const testRender = setTimeout(() => {
      if (isGLReady && !isRunning && glRef.current) {
        console.log('🔧 Testing render without benchmark...');
        startTest();
        setTimeout(stopTest, 2000); // Auto-stop after 2 seconds for testing
      }
    }, 1000);
    
    return () => {
      clearTimeout(testRender);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isGLReady]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.appTitle}>Volume Shader BM</Text>
        <Text style={styles.appSubtitle}>GPU Stress Test</Text>
        <Text style={styles.debugText}>{debugInfo}</Text>
        <Text style={styles.statusText}>
          {isGLReady ? '✅ GL Ready' : '🔄 Initializing...'}
        </Text>
      </View>
      
      {/* GLView MUST have a fixed height or flex to be visible */}
      <GLView 
        style={styles.glView} 
        onContextCreate={onContextCreate}
      />
      
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>FPS</Text>
          <Text style={[styles.statValue, { 
            color: currentFPS >= 45 ? '#00C853' : 
                   currentFPS >= 30 ? '#FFC107' : '#FF3D00' 
          }]}>
            {isRunning ? currentFPS : '--'}
          </Text>
          <Text style={styles.statRating}>{getPerformanceRating()}</Text>
        </View>
        
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>GPU LOAD</Text>
          <Text style={[styles.statValue, { color: getGpuLoadColor() }]}>
            {isRunning ? `${gpuLoad}%` : '--%'}
          </Text>
          <View style={styles.loadBar}>
            <View style={[styles.loadFill, { 
              width: `${Math.min(gpuLoad, 100)}%`, 
              backgroundColor: getGpuLoadColor() 
            }]} />
          </View>
        </View>
        
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>FRAMES</Text>
          <Text style={[styles.statValue, { color: '#64B5F6' }]}>
            {frameCountRef.current}
          </Text>
          <Text style={styles.statSubtext}>rendered</Text>
        </View>
      </View>
      
      <View style={styles.qualityControls}>
        <Text style={styles.qualityLabel}>Shader Quality:</Text>
        <View style={styles.qualityButtons}>
          {['low', 'medium', 'high', 'ultra'].map((quality) => (
            <TouchableOpacity
              key={quality}
              style={[
                styles.qualityButton,
                shaderQuality === quality && styles.qualityButtonActive,
                isRunning && styles.qualityButtonDisabled
              ]}
              onPress={() => updateShaderQuality(quality)}
              disabled={isRunning}
            >
              <Text style={[
                styles.qualityButtonText,
                shaderQuality === quality && styles.qualityButtonTextActive
              ]}>
                {quality.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      <View style={styles.controls}>
        <TouchableOpacity 
          style={[
            styles.button, 
            isRunning ? styles.stopButton : styles.startButton,
            (!isGLReady && !isRunning) && styles.disabledButton
          ]}
          onPress={isRunning ? stopTest : startTest}
          disabled={!isGLReady && !isRunning}
        >
          <Text style={styles.buttonText}>
            {!isGLReady ? 'INITIALIZING...' : 
             isRunning ? '⏹️ STOP TEST' : '🚀 START TEST'}
          </Text>
        </TouchableOpacity>
        
        <Text style={styles.instructions}>
          {isRunning 
            ? `Rendering frame ${frameCountRef.current}...` 
            : 'Press START to begin GPU benchmark'
          }
        </Text>
        
        <Text style={styles.warning}>
          {isRunning 
            ? '⚡ GPU under load - Check FPS counter'
            : '⚠️ GPU intensive test - Device may become warm'
          }
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  header: {
    padding: 15,
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
  },
  appTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  appSubtitle: {
    color: '#64B5F6',
    fontSize: 12,
    marginTop: 2,
    textAlign: 'center',
  },
  debugText: {
    color: '#FFD700',
    fontSize: 10,
    marginTop: 5,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  statusText: {
    color: '#00C853',
    fontSize: 10,
    marginTop: 3,
    fontWeight: '600',
    textAlign: 'center',
  },
  glView: {
    flex: 1, // CRITICAL: Must have flex to be visible
    minHeight: 300, // Minimum height to ensure visibility
    backgroundColor: '#000011',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(30, 30, 60, 0.8)',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    marginBottom: 3,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  statRating: {
    color: '#90CAF9',
    fontSize: 9,
    fontWeight: 'bold',
  },
  statSubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 9,
    marginTop: 1,
  },
  loadBar: {
    width: 50,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 3,
  },
  loadFill: {
    height: '100%',
    borderRadius: 2,
  },
  qualityControls: {
    padding: 12,
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
  },
  qualityLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  qualityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  qualityButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(100, 181, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(100, 181, 246, 0.3)',
    minWidth: 65,
    alignItems: 'center',
  },
  qualityButtonActive: {
    backgroundColor: 'rgba(100, 181, 246, 0.3)',
    borderColor: '#64B5F6',
  },
  qualityButtonDisabled: {
    opacity: 0.5,
  },
  qualityButtonText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    fontWeight: '600',
  },
  qualityButtonTextActive: {
    color: '#FFFFFF',
  },
  controls: {
    padding: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
    marginTop: 8,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 25,
    marginBottom: 10,
    minWidth: 180,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  startButton: {
    backgroundColor: '#00C853',
  },
  stopButton: {
    backgroundColor: '#FF3D00',
  },
  disabledButton: {
    backgroundColor: '#666666',
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  instructions: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
    fontStyle: 'italic',
  },
  warning: {
    color: '#FFC107',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});