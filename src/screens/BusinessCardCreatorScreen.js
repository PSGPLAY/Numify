import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
  Modal,
  Pressable,
  Alert,
  TextInput,
  Platform,
  Dimensions,
  PanResponder,
  Image,
  KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { COLORS, getGlobalFontFamily } from '../components/Common';
import { getBusinessCard, saveBusinessCard, getSettings, getProfile } from '../utils/storage';

const CustomSlider = ({ minimumValue = 0, maximumValue = 1, value, onValueChange, onSlidingComplete, minimumTrackTintColor }) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const startX = useRef(0);
  const currentX = useRef(0);

  const updateValue = (x, complete = false) => {
    if (containerWidth === 0) return;
    const clampedX = Math.max(0, Math.min(containerWidth, x));
    const percent = clampedX / containerWidth;
    const val = minimumValue + percent * (maximumValue - minimumValue);
    if (onValueChange) onValueChange(val);
    if (complete && onSlidingComplete) onSlidingComplete(val);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        startX.current = evt.nativeEvent.locationX;
        currentX.current = startX.current;
        updateValue(currentX.current);
      },
      onPanResponderMove: (evt, gestureState) => {
        currentX.current = startX.current + gestureState.dx;
        updateValue(currentX.current);
      },
      onPanResponderRelease: (evt, gestureState) => {
        currentX.current = startX.current + gestureState.dx;
        updateValue(currentX.current, true);
      },
      onPanResponderTerminate: () => {
        updateValue(currentX.current, true);
      }
    })
  ).current;

  const percentage = containerWidth > 0 ? ((value - minimumValue) / (maximumValue - minimumValue)) * 100 : 0;

  return (
    <View 
      style={{ height: 30, justifyContent: 'center' }} 
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      {...panResponder.panHandlers}
    >
      <View style={{ height: 4, backgroundColor: '#ddd', borderRadius: 2, width: '100%' }}>
        <View style={{ height: 4, backgroundColor: minimumTrackTintColor || '#007AFF', borderRadius: 2, width: `${Math.max(0, Math.min(100, percentage))}%` }} />
      </View>
      <View style={{
        position: 'absolute',
        left: `${Math.max(0, Math.min(100, percentage))}%`,
        marginLeft: -10,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#fff',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84
      }} />
    </View>
  );
};

// ─── Virtual Canvas Dimension Settings ──────────────────────────────
const VIRTUAL_WIDTH = 350;
const VIRTUAL_HEIGHT = 200;
const CARD_RATIO = VIRTUAL_WIDTH / VIRTUAL_HEIGHT; // 1.75

// ─── Preset Libraries ────────────────────────────────────────────────
const parseColorToRGBA = (colorStr) => {
  if (!colorStr) return { r: 0, g: 0, b: 0, a: 1 };
  const str = colorStr.trim().toLowerCase();
  if (str.startsWith('#')) {
    let hex = str.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
    if (hex.length >= 6) {
      const r = parseInt(hex.substring(0,2), 16) || 0;
      const g = parseInt(hex.substring(2,4), 16) || 0;
      const b = parseInt(hex.substring(4,6), 16) || 0;
      let a = 1;
      if (hex.length === 8) a = (parseInt(hex.substring(6,8), 16) || 255) / 255;
      return { r, g, b, a };
    }
  } else if (str.startsWith('rgb')) {
    const match = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      return {
        r: parseInt(match[1]),
        g: parseInt(match[2]),
        b: parseInt(match[3]),
        a: match[4] ? parseFloat(match[4]) : 1
      };
    }
  }
  return { r: 0, g: 0, b: 0, a: 1 };
};

const CURATED_COLORS = [
  { name: 'Charcoal', hex: '#1A1C1C' },
  { name: 'Sage Green', hex: '#506448' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Crimson', hex: '#B91C1C' },
  { name: 'Gold', hex: '#D97706' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Purple', hex: '#8B5CF6' },
  { name: 'Slate', hex: '#4B5563' },
  { name: 'White', hex: '#FFFFFF' },
];

const CARD_BACKGROUND_COLORS = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Cream', hex: '#FFF9E6' },
  { name: 'Light Grey', hex: '#ECEFF1' },
  { name: 'Charcoal', hex: '#1A1C1C' },
  { name: 'Dark Grey', hex: '#1E1E1E' },
  { name: 'Sage Green', hex: '#506448' },
  { name: 'Soft Blue', hex: '#D5F3FE' },
  { name: 'Soft Rose', hex: '#FEE5E5' },
];

const LOGO_OPTIONS = [
  { name: 'Aperture', icon: 'aperture' },
  { name: 'CPU', icon: 'cpu' },
  { name: 'Feather', icon: 'feather' },
  { name: 'Briefcase', icon: 'briefcase' },
  { name: 'Activity', icon: 'activity' },
  { name: 'Triangle', icon: 'triangle' },
  { name: 'Star', icon: 'star' },
  { name: 'Sun', icon: 'sun' },
];

const ICON_OPTIONS = [
  { name: 'Phone', icon: 'phone' },
  { name: 'Mail', icon: 'mail' },
  { name: 'Map Pin', icon: 'map-pin' },
  { name: 'Globe', icon: 'globe' },
  { name: 'User', icon: 'user' },
  { name: 'Instagram', icon: 'instagram' },
  { name: 'Facebook', icon: 'facebook' },
  { name: 'LinkedIn', icon: 'linkedin' },
];

const TEMPLATES = {
  Blank: {
    cardBgColor: '#FFFFFF',
    elements: [],
  },
  Studio: {
    cardBgColor: '#FFFFFF',
    elements: [
      { id: 'logo_1', type: 'logo', x: 25, y: 22, width: 22, height: 22, content: 'aperture', style: { color: '#506448' }, zIndex: 0 },
      { id: 'text_1', type: 'text', x: 52, y: 23, width: 100, height: 20, content: 'Studio.', style: { fontSize: 16, color: '#506448', fontWeight: 'bold', fontFamily: 'System', textAlign: 'left' }, zIndex: 1 },
      { id: 'text_2', type: 'text', x: 25, y: 65, width: 220, height: 28, content: 'Prajwal Shrestha', style: { fontSize: 22, color: '#1A1C1C', fontWeight: 'bold', fontFamily: 'Kalam', textAlign: 'left' }, zIndex: 2 },
      { id: 'text_3', type: 'text', x: 25, y: 92, width: 220, height: 16, content: 'Creative Director', style: { fontSize: 10, color: '#506448', fontWeight: 'bold', fontFamily: 'System', textAlign: 'left' }, zIndex: 3 },
      { id: 'divider_1', type: 'divider', x: 25, y: 130, width: 300, height: 1, style: { color: '#e2e2e2' }, zIndex: 4 },
      { id: 'icon_1', type: 'icon', x: 25, y: 147, width: 12, height: 12, content: 'phone', style: { color: '#747870' }, zIndex: 5 },
      { id: 'text_4', type: 'text', x: 42, y: 145, width: 140, height: 15, content: '+1 (555) 123-4567', style: { fontSize: 9, color: '#1A1C1C', fontFamily: 'System', textAlign: 'left' }, zIndex: 6 },
      { id: 'icon_2', type: 'icon', x: 25, y: 167, width: 12, height: 12, content: 'mail', style: { color: '#747870' }, zIndex: 7 },
      { id: 'text_5', type: 'text', x: 42, y: 165, width: 140, height: 15, content: 'hello@prajwal.design', style: { fontSize: 9, color: '#1A1C1C', fontFamily: 'System', textAlign: 'left' }, zIndex: 8 },
      { id: 'icon_3', type: 'icon', x: 200, y: 147, width: 12, height: 12, content: 'globe', style: { color: '#747870' }, zIndex: 9 },
      { id: 'text_6', type: 'text', x: 217, y: 145, width: 110, height: 15, content: 'prajwal.design', style: { fontSize: 9, color: '#1A1C1C', fontFamily: 'System', textAlign: 'left' }, zIndex: 10 }
    ]
  },
  Minimal: {
    cardBgColor: '#FFFFFF',
    elements: [
      { id: 't1', type: 'text', x: 25, y: 35, width: 200, height: 28, content: 'Alex Mercer', style: { fontSize: 22, color: '#1A1C1C', fontWeight: 'bold', fontFamily: 'System' }, zIndex: 0 },
      { id: 't2', type: 'text', x: 25, y: 65, width: 200, height: 20, content: 'Product Designer', style: { fontSize: 13, color: '#747870', fontFamily: 'System' }, zIndex: 1 },
      { id: 'i1', type: 'icon', x: 25, y: 112, width: 14, height: 14, content: 'phone', style: { color: '#747870' }, zIndex: 2 },
      { id: 't3', type: 'text', x: 45, y: 110, width: 160, height: 18, content: '+1 (555) 019-2834', style: { fontSize: 11, color: '#1A1C1C', fontFamily: 'System' }, zIndex: 3 },
      { id: 'i2', type: 'icon', x: 25, y: 137, width: 14, height: 14, content: 'mail', style: { color: '#747870' }, zIndex: 4 },
      { id: 't4', type: 'text', x: 45, y: 135, width: 160, height: 18, content: 'alex@mercer.design', style: { fontSize: 11, color: '#1A1C1C', fontFamily: 'System' }, zIndex: 5 },
      { id: 'q1', type: 'qr', x: 260, y: 35, width: 65, height: 65, content: 'https://numify.app/alex', style: {}, zIndex: 6 }
    ],
  },
  Corporate: {
    cardBgColor: '#ECEFF1',
    elements: [
      { id: 'l1', type: 'logo', x: 30, y: 25, width: 24, height: 24, content: 'briefcase', style: { color: '#506448' }, zIndex: 0 },
      { id: 't1', type: 'text', x: 60, y: 27, width: 160, height: 22, content: 'VERTEX CORP', style: { fontSize: 14, color: '#506448', fontWeight: 'bold', fontFamily: 'System' }, zIndex: 1 },
      { id: 't2', type: 'text', x: 30, y: 70, width: 180, height: 26, content: 'Sarah Jenkins', style: { fontSize: 18, color: '#1A1C1C', fontWeight: 'bold', fontFamily: 'System' }, zIndex: 2 },
      { id: 't3', type: 'text', x: 30, y: 96, width: 180, height: 20, content: 'VP of Operations', style: { fontSize: 12, color: '#747870', fontFamily: 'System' }, zIndex: 3 },
      { id: 'i1', type: 'icon', x: 30, y: 137, width: 12, height: 12, content: 'phone', style: { color: '#1A1C1C' }, zIndex: 4 },
      { id: 't4', type: 'text', x: 48, y: 135, width: 160, height: 16, content: '+1 (555) 234-5678', style: { fontSize: 10, color: '#1A1C1C', fontFamily: 'System' }, zIndex: 5 },
      { id: 'i2', type: 'icon', x: 30, y: 157, width: 12, height: 12, content: 'mail', style: { color: '#1A1C1C' }, zIndex: 6 },
      { id: 't5', type: 'text', x: 48, y: 155, width: 160, height: 16, content: 's.jenkins@vertex.com', style: { fontSize: 10, color: '#1A1C1C', fontFamily: 'System' }, zIndex: 7 },
      { id: 'q1', type: 'qr', x: 255, y: 55, width: 70, height: 70, content: 'https://vertex.com/jenkins', style: {}, zIndex: 8 }
    ],
  },
  Developer: {
    cardBgColor: '#1E1E1E',
    elements: [
      { id: 't1', type: 'text', x: 20, y: 25, width: 200, height: 20, content: 'const developer = {', style: { fontSize: 11, color: '#E0E2E4', fontFamily: 'monospace' }, zIndex: 0 },
      { id: 't2', type: 'text', x: 35, y: 50, width: 200, height: 20, content: "name: 'Devin Cole',", style: { fontSize: 11, color: '#9CCC65', fontFamily: 'monospace' }, zIndex: 1 },
      { id: 't3', type: 'text', x: 35, y: 75, width: 220, height: 20, content: "role: 'Fullstack Dev',", style: { fontSize: 11, color: '#64B5F6', fontFamily: 'monospace' }, zIndex: 2 },
      { id: 't4', type: 'text', x: 35, y: 100, width: 220, height: 20, content: "github: 'devin-codes',", style: { fontSize: 11, color: '#FFB74D', fontFamily: 'monospace' }, zIndex: 3 },
      { id: 't5', type: 'text', x: 35, y: 125, width: 220, height: 20, content: "phone: '101.010.1010'", style: { fontSize: 11, color: '#E2E2E2', fontFamily: 'monospace' }, zIndex: 4 },
      { id: 't6', type: 'text', x: 20, y: 150, width: 200, height: 20, content: '};', style: { fontSize: 11, color: '#E0E2E4', fontFamily: 'monospace' }, zIndex: 5 },
      { id: 'l1', type: 'logo', x: 275, y: 25, width: 24, height: 24, content: 'cpu', style: { color: '#64B5F6' }, zIndex: 6 },
      { id: 'q1', type: 'qr', x: 255, y: 105, width: 65, height: 65, content: 'https://github.com/devin-codes', style: {}, zIndex: 7 }
    ],
  },
  Creative: {
    cardBgColor: '#FFF9E6',
    elements: [
      { id: 'l1', type: 'logo', x: 30, y: 25, width: 24, height: 24, content: 'pen-tool', style: { color: '#E65100' }, zIndex: 0 },
      { id: 't1', type: 'text', x: 60, y: 27, width: 180, height: 20, content: 'AMPLIFY STUDIO', style: { fontSize: 13, color: '#E65100', fontWeight: 'bold', fontFamily: 'Kalam' }, zIndex: 1 },
      { id: 't2', type: 'text', x: 30, y: 75, width: 200, height: 32, content: 'Clara Winters', style: { fontSize: 20, color: '#1A1C1C', fontWeight: 'bold', fontFamily: 'Kalam' }, zIndex: 2 },
      { id: 't3', type: 'text', x: 30, y: 110, width: 200, height: 22, content: 'Creative Director', style: { fontSize: 13, color: '#E65100', fontFamily: 'Kalam' }, zIndex: 3 },
      { id: 't4', type: 'text', x: 30, y: 155, width: 290, height: 18, content: 'hello@amplify.studio  •  +1 (555) 876-5432', style: { fontSize: 10, color: '#5D4037', fontFamily: 'System' }, zIndex: 4 },
      { id: 'q1', type: 'qr', x: 260, y: 65, width: 60, height: 60, content: 'https://amplify.studio', style: {}, zIndex: 5 }
    ],
  },
  Dark: {
    cardBgColor: '#121212',
    elements: [
      { id: 't1', type: 'text', x: 30, y: 25, width: 220, height: 22, content: 'AURA ENTERPRISES', style: { fontSize: 13, color: '#D4AF37', fontWeight: 'bold', fontFamily: 'System' }, zIndex: 0 },
      { id: 't2', type: 'text', x: 30, y: 65, width: 200, height: 28, content: 'Marcus Sterling', style: { fontSize: 20, color: '#FFFFFF', fontWeight: 'bold', fontFamily: 'System' }, zIndex: 1 },
      { id: 't3', type: 'text', x: 30, y: 92, width: 200, height: 20, content: 'Managing Director', style: { fontSize: 12, color: '#D4AF37', fontFamily: 'System' }, zIndex: 2 },
      { id: 't4', type: 'text', x: 30, y: 135, width: 200, height: 18, content: 'm.sterling@aura.io', style: { fontSize: 10, color: '#E0E0E0', fontFamily: 'System' }, zIndex: 3 },
      { id: 't5', type: 'text', x: 30, y: 155, width: 200, height: 18, content: '+1 (555) 777-8888', style: { fontSize: 10, color: '#E0E0E0', fontFamily: 'System' }, zIndex: 4 },
      { id: 'q1', type: 'qr', x: 255, y: 55, width: 65, height: 65, content: 'https://aura.io/sterling', style: {}, zIndex: 5 }
    ],
  }
};

// ─── Sub-Component for Draggable Canvas Element ──────────────────────
const DraggableElement = ({
  element,
  isSelected,
  scale,
  isPreview,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
  children
}) => {
  const panResponder = useRef(null);
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  const propsRef = useRef({ element, onSelect, onDragStart, onDragEnd, isPreview, scale });
  useEffect(() => {
    propsRef.current = { element, onSelect, onDragStart, onDragEnd, isPreview, scale };
  });

  useEffect(() => {
    pan.setValue({ x: 0, y: 0 });
  }, [element.x, element.y, pan]);

  if (!panResponder.current) {
    panResponder.current = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return !propsRef.current.isPreview && (Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2);
      },
      onPanResponderGrant: () => {
        const p = propsRef.current;
        p.onSelect(p.element.id);
        p.onDragStart();
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (evt, gestureState) => {
        const p = propsRef.current;
        if (p.isPreview) return;
        const dxBase = gestureState.dx / p.scale;
        const dyBase = gestureState.dy / p.scale;
        let newX = p.element.x + dxBase;
        let newY = p.element.y + dyBase;

        // Apply light snap-to-grid (multiple of 5 base units)
        newX = Math.round(newX / 5) * 5;
        newY = Math.round(newY / 5) * 5;
        newX = Math.max(0, Math.min(VIRTUAL_WIDTH - p.element.width, newX));
        newY = Math.max(0, Math.min(VIRTUAL_HEIGHT - p.element.height, newY));

        pan.setValue({ x: 0, y: 0 });
        p.onDragEnd(p.element.id, newX, newY);
      },
      onPanResponderTerminate: () => {
        pan.setValue({ x: 0, y: 0 });
      }
    });
  }

  return (
    <Animated.View
      {...panResponder.current.panHandlers}
      style={[
        styles.draggableOuter,
        {
          left: element.x * scale,
          top: element.y * scale,
          width: element.width * scale,
          height: element.height * scale,
          zIndex: element.zIndex || 0,
          transform: [
            { translateX: pan.x },
            { translateY: pan.y }
          ]
        }
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => onSelect(element.id)}
        disabled={isPreview}
        style={[
          styles.draggableInner,
          isSelected && !isPreview && styles.selectedBorder,
        ]}
      >
        {children}

        {/* Render selection circular corner handles (mock resize handles to match reference) */}
        {isSelected && !isPreview && (
          <>
            <View style={[styles.resizeHandle, styles.handleNW]} />
            <View style={[styles.resizeHandle, styles.handleNE]} />
            <View style={[styles.resizeHandle, styles.handleSW]} />
            <View style={[styles.resizeHandle, styles.handleSE]} />
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen Component ───────────────────────────────────────────
export default function BusinessCardCreatorScreen({ navigation }) {
  const [settings, setSettings] = useState({ darkMode: false });
  const [elements, setElements] = useState([]);
  const [cardBgColor, setCardBgColor] = useState('#FFFFFF');
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [profile, setProfile] = useState(null);
  
  // History Undo/Redo Stacks
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  
  // Workspace UI settings
  const [showGrid, setShowGrid] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  
  // Add elements sheet visibility
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  
  // Save flow states
  const [showSaveAnimation, setShowSaveAnimation] = useState(false);
  const saveAnimScale = useRef(new Animated.Value(0)).current;
  const saveAnimOpacity = useRef(new Animated.Value(0)).current;

  // Track the active property editing sub-tab ('content' | 'font' | 'color' | 'size' | 'align' | 'shape' | 'link' | 'layer')
  const [activePropTab, setActivePropTab] = useState('content');
  const [currentTemplate, setCurrentTemplate] = useState('Studio');

  // Track state before editing or dragging starts
  const preDragState = useRef(null);
  const preEditState = useRef(null);

  // Load Settings and Card design
  useEffect(() => {
    const loadData = async () => {
      const storedSettings = await getSettings();
      setSettings(storedSettings || { darkMode: false });

      const storedProfile = await getProfile();
      setProfile(storedProfile);

      const savedCard = await getBusinessCard();
      if (savedCard && savedCard.elements) {
        setElements(savedCard.elements);
        setCardBgColor(savedCard.cardBgColor || '#FFFFFF');
        setCurrentTemplate(savedCard.currentTemplate || 'Studio');
      } else {
        // Pre-load Studio Template
        loadTemplatePreset('Studio');
      }
    };
    loadData();
  }, []);

  const isDark = settings.darkMode;
  const screenBg = isDark ? '#121212' : '#f4f5f6';
  const controlPanelBg = isDark ? COLORS.darkSurface : '#ffffff';
  const controlBorderCol = isDark ? COLORS.darkBorder : '#e2e2e2';
  const labelTextColor = isDark ? COLORS.darkText : COLORS.onBackground;
  
  // Header styles (matching the reference Sage Green layout)
  const headerBg = isDark ? '#2b2a30' : COLORS.primaryContainer; // Sage green #cde4c1
  const headerTextCol = isDark ? COLORS.darkText : COLORS.onPrimaryContainer; // #52674b

  // Calculate scaling based on current device screen width
  const { width: screenWidth } = Dimensions.get('window');
  const canvasWidth = Math.min(screenWidth - 32, 380);
  const scale = canvasWidth / VIRTUAL_WIDTH;
  const canvasHeight = canvasWidth / CARD_RATIO;

  // Reset active tab depending on the selected element type
  useEffect(() => {
    if (selectedElementId) {
      const el = elements.find(item => item.id === selectedElementId);
      if (el) {
        if (el.type === 'text') setActivePropTab('content');
        else if (el.type === 'logo' || el.type === 'icon') setActivePropTab('shape');
        else if (el.type === 'qr') setActivePropTab('link');
        else if (el.type === 'divider') setActivePropTab('color');
      }
    }
  }, [selectedElementId]);

  // ─── Undo / Redo / History Helpers ─────────────────────────────────
  const pushState = (newElements, newBgColor, newTemplateName) => {
    setUndoStack(prev => [...prev.slice(-19), { elements, cardBgColor, currentTemplate }]);
    setRedoStack([]);
    if (newElements !== undefined) setElements(newElements);
    if (newBgColor !== undefined) setCardBgColor(newBgColor);
    if (newTemplateName !== undefined) setCurrentTemplate(newTemplateName);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setRedoStack(prev => [...prev, { elements, cardBgColor, currentTemplate }]);
    setElements(previous.elements);
    setCardBgColor(previous.cardBgColor);
    setCurrentTemplate(previous.currentTemplate || 'Studio');
    setSelectedElementId(null);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    setUndoStack(prev => [...prev, { elements, cardBgColor, currentTemplate }]);
    setElements(next.elements);
    setCardBgColor(next.cardBgColor);
    setCurrentTemplate(next.currentTemplate || 'Studio');
    setSelectedElementId(null);
  };

  // ─── Drag & Drop Event Emitters ────────────────────────────────────
  const handleDragStart = () => {
    preDragState.current = { elements: [...elements], cardBgColor, currentTemplate };
  };

  const handleDragEnd = (id, finalX, finalY) => {
    const original = preDragState.current?.elements?.find(el => el.id === id);
    if (!original || (original.x === finalX && original.y === finalY)) {
      return; // Element didn't move
    }

    setUndoStack(prev => [...prev.slice(-19), preDragState.current]);
    setRedoStack([]);
    setElements(prev => prev.map(el => el.id === id ? { ...el, x: finalX, y: finalY } : el));
  };

  // ─── Text Input History Handlers ───────────────────────────────────
  const handleTextInputFocus = () => {
    preEditState.current = { elements: [...elements], cardBgColor, currentTemplate };
  };

  const handleTextChange = (id, newText) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, content: newText } : el));
  };

  const handleTextInputBlur = (id, finalContent) => {
    const original = preEditState.current?.elements?.find(el => el.id === id);
    if (original && original.content !== finalContent) {
      setUndoStack(prev => [...prev.slice(-19), preEditState.current]);
      setRedoStack([]);
    }
  };

  const handleColorChange = (id, newColor) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, style: { ...el.style, color: newColor } } : el));
  };

  const handleStyleInputBlur = (id, property, finalValue) => {
    const original = preEditState.current?.elements?.find(el => el.id === id);
    if (original && original.style?.[property] !== finalValue) {
      setUndoStack(prev => [...prev.slice(-19), preEditState.current]);
      setRedoStack([]);
    }
  };

  // ─── Element Addition Triggers ─────────────────────────────────────
  const getNextZIndex = () => {
    return elements.length > 0 ? Math.max(...elements.map(el => el.zIndex || 0)) + 1 : 0;
  };

  const addTextElement = () => {
    pushState();
    const newEl = {
      id: `text_${Date.now()}`,
      type: 'text',
      x: (VIRTUAL_WIDTH - 150) / 2,
      y: (VIRTUAL_HEIGHT - 25) / 2,
      width: 150,
      height: 25,
      content: 'New Text',
      style: {
        fontSize: 14,
        color: '#1A1C1C',
        fontWeight: 'normal',
        fontStyle: 'normal',
        textAlign: 'center',
        fontFamily: 'System',
      },
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };

  const addLogoElement = () => {
    pushState();
    const newEl = {
      id: `logo_${Date.now()}`,
      type: 'logo',
      x: (VIRTUAL_WIDTH - 30) / 2,
      y: (VIRTUAL_HEIGHT - 30) / 2,
      width: 30,
      height: 30,
      content: 'aperture',
      style: {
        color: '#506448'
      },
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };

  const addQRcodeElement = () => {
    pushState();
    const newEl = {
      id: `qr_${Date.now()}`,
      type: 'qr',
      x: (VIRTUAL_WIDTH - 60) / 2,
      y: (VIRTUAL_HEIGHT - 60) / 2,
      width: 60,
      height: 60,
      content: 'https://numify.app',
      style: {},
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };

  const addIconTypeElement = (iconName) => {
    pushState();
    const newEl = {
      id: `icon_${Date.now()}`,
      type: 'icon',
      x: (VIRTUAL_WIDTH - 20) / 2,
      y: (VIRTUAL_HEIGHT - 20) / 2,
      width: 20,
      height: 20,
      content: iconName,
      style: {
        color: '#1A1C1C'
      },
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };
  const addShapeElement = (shapeType) => {
    pushState();
    const newEl = {
      id: `shape_${Date.now()}`,
      type: 'shape',
      x: (VIRTUAL_WIDTH - 40) / 2,
      y: (VIRTUAL_HEIGHT - 40) / 2,
      width: shapeType === 'rectangle' ? 60 : 40,
      height: 40,
      content: shapeType,
      style: {
        color: '#1A1C1C'
      },
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };

  const addContactPair = (iconName, textType) => {
    pushState();
    
    let defaultText = 'Contact Info';
    if (profile) {
      if (textType === 'phone') defaultText = profile.phone || '+1 (555) 000-0000';
      else if (textType === 'email') defaultText = profile.email || 'hello@example.com';
      else if (textType === 'website') defaultText = profile.website || 'www.example.com';
      else if (textType === 'social') defaultText = profile.instagram || profile.linkedin || profile.facebook || '@social';
      else if (textType === 'address') defaultText = '123 Main St, City';
    } else {
      if (textType === 'phone') defaultText = '+1 (555) 000-0000';
      else if (textType === 'email') defaultText = 'hello@example.com';
      else if (textType === 'website') defaultText = 'www.example.com';
      else if (textType === 'social') defaultText = '@social';
      else if (textType === 'address') defaultText = '123 Main St, City';
    }

    const timestamp = Date.now();
    const startZ = getNextZIndex();
    
    const iconEl = {
      id: `icon_${timestamp}`,
      type: 'icon',
      x: (VIRTUAL_WIDTH - 150) / 2,
      y: (VIRTUAL_HEIGHT - 20) / 2,
      width: 14,
      height: 14,
      content: iconName,
      style: { color: '#1A1C1C' },
      zIndex: startZ
    };
    
    const textEl = {
      id: `text_${timestamp}`,
      type: 'text',
      x: ((VIRTUAL_WIDTH - 150) / 2) + 20,
      y: ((VIRTUAL_HEIGHT - 20) / 2) - 2,
      width: 130,
      height: 18,
      content: defaultText,
      style: {
        fontSize: 11,
        color: '#1A1C1C',
        fontWeight: 'normal',
        fontStyle: 'normal',
        textAlign: 'left',
        fontFamily: 'System',
      },
      zIndex: startZ + 1
    };

    setElements(prev => [...prev, iconEl, textEl]);
    setSelectedElementId(textEl.id);
    setAddSheetVisible(false);
  };

  const addDividerElement = () => {
    pushState();
    const newEl = {
      id: `divider_${Date.now()}`,
      type: 'divider',
      x: (VIRTUAL_WIDTH - 150) / 2,
      y: (VIRTUAL_HEIGHT - 4) / 2,
      width: 150,
      height: 4,
      content: '',
      style: {
        color: '#e2e2e2'
      },
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setAddSheetVisible(false);
  };

  // ─── Custom Styles & Layout Modifiers ──────────────────────────────
  const deleteSelectedElement = () => {
    if (!selectedElementId) return;
    pushState();
    setElements(prev => prev.filter(el => el.id !== selectedElementId));
    setSelectedElementId(null);
  };

  const duplicateSelectedElement = () => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected) return;
    pushState();
    const copy = {
      ...selected,
      id: `${selected.type}_${Date.now()}`,
      x: Math.min(VIRTUAL_WIDTH - selected.width, selected.x + 10),
      y: Math.min(VIRTUAL_HEIGHT - selected.height, selected.y + 10),
      zIndex: getNextZIndex()
    };
    setElements(prev => [...prev, copy]);
    setSelectedElementId(copy.id);
  };

  const changeTextWeight = () => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'text') return;
    pushState();
    const isBold = selected.style?.fontWeight === 'bold';
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, fontWeight: isBold ? 'normal' : 'bold' }
    } : el));
  };

  const changeTextStyle = () => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'text') return;
    pushState();
    const isItalic = selected.style?.fontStyle === 'italic';
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, fontStyle: isItalic ? 'normal' : 'italic' }
    } : el));
  };

  const changeTextAlignment = (align) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'text') return;
    pushState();
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, textAlign: align }
    } : el));
  };

  const changeFontFamily = (family) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'text') return;
    pushState();
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, fontFamily: family }
    } : el));
  };

  const changeElementFontSize = (amount) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'text') return;
    pushState();
    const curSize = selected.style?.fontSize || 14;
    const newSize = Math.max(8, Math.min(64, curSize + amount));
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, fontSize: newSize }
    } : el));
  };

  // Resize Width & Height of Logos, Icons, and Dividers proportionally using buttons
  const changeElementDimensions = (amount) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type === 'text') return;
    pushState();
    
    const curWidth = selected.width;
    const curHeight = selected.height;
    
    const newWidth = Math.max(8, Math.min(240, curWidth + amount));
    // For divider, we only scale width. For logos/icons, scale both.
    const newHeight = selected.type === 'divider' ? curHeight : Math.max(8, Math.min(240, curHeight + (amount * (curHeight / curWidth))));
    
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      width: newWidth,
      height: newHeight
    } : el));
  };

  const changeElementColor = (colorHex) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected) return;
    pushState();
    setElements(prev => prev.map(el => el.id === selectedElementId ? {
      ...el,
      style: { ...el.style, color: colorHex }
    } : el));
  };

  const changeLogoShape = (shapeIcon) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'logo') return;
    pushState();
    setElements(prev => prev.map(el => el.id === selectedElementId ? { ...el, content: shapeIcon } : el));
  };

  const changeIconShape = (iconName) => {
    const selected = elements.find(el => el.id === selectedElementId);
    if (!selected || selected.type !== 'icon') return;
    pushState();
    setElements(prev => prev.map(el => el.id === selectedElementId ? { ...el, content: iconName } : el));
  };

  // ─── Layer Ordering Stack Manipulations ────────────────────────────
  const bringSelectedForward = () => {
    const idx = elements.findIndex(el => el.id === selectedElementId);
    if (idx === -1 || idx === elements.length - 1) return; // already top
    pushState();
    const list = [...elements];
    const temp = list[idx];
    list[idx] = list[idx + 1];
    list[idx + 1] = temp;
    setElements(list.map((el, index) => ({ ...el, zIndex: index })));
  };

  const sendSelectedBackward = () => {
    const idx = elements.findIndex(el => el.id === selectedElementId);
    if (idx === -1 || idx === 0) return; // already bottom
    pushState();
    const list = [...elements];
    const temp = list[idx];
    list[idx] = list[idx - 1];
    list[idx - 1] = temp;
    setElements(list.map((el, index) => ({ ...el, zIndex: index })));
  };

  // ─── Template Preset Loader ────────────────────────────────────────
  const loadTemplatePreset = (templateName) => {
    const preset = TEMPLATES[templateName];
    if (!preset) return;

    const newItems = preset.elements.map((el, index) => ({
      ...el,
      id: `${el.type}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      zIndex: index
    }));

    if (elements.length > 0) {
      pushState(newItems, preset.cardBgColor, templateName);
    } else {
      setElements(newItems);
      setCardBgColor(preset.cardBgColor);
      setCurrentTemplate(templateName);
    }
    setSelectedElementId(null);
  };

  // ─── Render Skew Card Decoration from Reference ───────────────────
  const CardBackgroundDecoration = () => {
    if (currentTemplate === 'Corporate') {
      return (
        <View style={[styles.corpSidebar, { backgroundColor: isDark ? '#394c32' : '#cde4c1' }]} />
      );
    }
    if (currentTemplate === 'Creative') {
      return (
        <>
          <View style={[styles.creativeDecoTR, { backgroundColor: isDark ? '#394c32' : '#cde4c1' }]} />
          <View style={[styles.creativeDecoBL, { backgroundColor: isDark ? '#474746' : '#e2dfde' }]} />
        </>
      );
    }
    if (currentTemplate === 'Modern') {
      return (
        <View style={[styles.modernSidebar, { backgroundColor: '#506448' }]}>
          <Feather name="qr-code" size={32} color="#ffffff" style={{ opacity: 0.15 }} />
        </View>
      );
    }
    if (currentTemplate === 'Studio') {
      // Skew shape decoration exactly matching: absolute top-0 right-0 w-32 h-full bg-primary-container opacity-50 skew-x-[-20deg] translate-x-10
      return (
        <View style={[styles.studioSkewDeco, { backgroundColor: isDark ? '#394c32' : '#cde4c1' }]} />
      );
    }
    return null;
  };

  // ─── Save Flow & Custom Animation ──────────────────────────────────
  const handleSave = async () => {
    setSelectedElementId(null);
    const data = {
      elements,
      cardBgColor,
      currentTemplate
    };
    const success = await saveBusinessCard(data);
    if (success) {
      setShowSaveAnimation(true);
      Animated.parallel([
        Animated.spring(saveAnimScale, {
          toValue: 1,
          tension: 80,
          friction: 7,
          useNativeDriver: true
        }),
        Animated.timing(saveAnimOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true
        })
      ]).start(() => {
        setTimeout(() => {
          Animated.timing(saveAnimOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true
          }).start(() => {
            setShowSaveAnimation(false);
            navigation.goBack();
          });
        }, 1200);
      });
    } else {
      Alert.alert('Error', 'Could not save your design. Please try again.');
    }
  };

  // Find currently selected element details
  const selectedElement = elements.find(el => el.id === selectedElementId);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: screenBg }]}>
      {/* ── Header Toolbar ── */}
      <View style={[styles.header, { backgroundColor: headerBg }]}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.goBack()}
        >
          {/* Close (X) icon as shown in the reference HTML */}
          <Feather name="x" size={24} color={headerTextCol} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: headerTextCol }]}>
          Business Card Creator
        </Text>

        <View style={styles.headerRightControls}>
          <TouchableOpacity
            style={[styles.headerBtn, undoStack.length === 0 && styles.disabledBtn]}
            disabled={undoStack.length === 0}
            onPress={handleUndo}
          >
            <Feather name="corner-up-left" size={20} color={headerTextCol} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, redoStack.length === 0 && styles.disabledBtn]}
            disabled={redoStack.length === 0}
            onPress={handleRedo}
          >
            <Feather name="corner-up-right" size={20} color={headerTextCol} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, styles.saveButton]}
            onPress={handleSave}
          >
            <Feather name="save" size={20} color={COLORS.surface} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Template Scroll Selector ── */}
      {!isPreview && (
        <View style={[styles.templateContainer, { borderBottomColor: controlBorderCol }]}>
          <Text style={[styles.controlSectionTitle, { color: labelTextColor }]}>Templates</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templateScroll}>
            {Object.keys(TEMPLATES).map((tplName) => (
              <TouchableOpacity
                key={tplName}
                style={[
                  styles.templateTagBtn,
                  currentTemplate === tplName && styles.templateTagBtnActive,
                  { borderColor: controlBorderCol }
                ]}
                onPress={() => loadTemplatePreset(tplName)}
              >
                <Text style={[
                  styles.templateTagText,
                  { color: labelTextColor },
                  currentTemplate === tplName && { color: COLORS.primary }
                ]}>
                  {tplName}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Main Canvas Design Workspace ── */}
      <Pressable
        style={styles.workspaceContainer}
        onPress={() => setSelectedElementId(null)}
      >
        <View
          style={[
            styles.canvasCard,
            {
              width: canvasWidth,
              height: canvasHeight,
              backgroundColor: cardBgColor,
              shadowColor: '#000',
            }
          ]}
        >
          {/* Skew Background Decoration Shapes */}
          <CardBackgroundDecoration />

          {/* Snap Grid Helper Lines */}
          {showGrid && !isPreview && (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              {Array.from({ length: 13 }, (_, i) => (i + 1) * 25).map(x => (
                <View
                  key={`col-${x}`}
                  style={[
                    styles.gridLineCol,
                    { left: x * scale, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }
                  ]}
                />
              ))}
              {Array.from({ length: 7 }, (_, i) => (i + 1) * 25).map(y => (
                <View
                  key={`row-${y}`}
                  style={[
                    styles.gridLineRow,
                    { top: y * scale, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }
                  ]}
                />
              ))}
            </View>
          )}

          {/* Empty Canvas Placeholder (matching empty card canvas reference) */}
          {elements.length === 0 && (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.emptyPlaceholder}
              onPress={() => setAddSheetVisible(true)}
            >
              <View style={[styles.emptyAddBtn, { backgroundColor: COLORS.primaryContainer }]}>
                <Feather name="plus" size={30} color={COLORS.onPrimaryContainer} />
              </View>
              <Text style={styles.emptyText}>Tap to start designing your business card</Text>
            </TouchableOpacity>
          )}

          {/* Render Active Elements */}
          {elements.map((el) => {
            const isSelected = el.id === selectedElementId;

            let childUI = null;
            if (el.type === 'text') {
              childUI = (
                <Text
                  style={{
                    fontSize: el.style?.fontSize ? el.style.fontSize * scale : 14 * scale,
                    color: el.style?.color || '#1A1C1C',
                    fontWeight: el.style?.fontWeight || 'normal',
                    fontStyle: el.style?.fontStyle || 'normal',
                    textAlign: el.style?.textAlign || 'center',
                    fontFamily: el.style?.fontFamily === 'monospace' ? (Platform.OS === 'ios' ? 'Courier' : 'monospace') : (el.style?.fontFamily === 'Kalam' ? 'Kalam' : 'System'),
                    width: '100%',
                    height: '100%',
                  }}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                >
                  {el.content}
                </Text>
              );
            } else if (el.type === 'logo') {
              childUI = (
                <Feather
                  name={el.content}
                  size={el.width * scale}
                  color={el.style?.color || '#506448'}
                  style={{ textAlign: 'center' }}
                />
              );
            } else if (el.type === 'qr') {
              childUI = (
                <Image
                  source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(el.content)}` }}
                  style={styles.qrImage}
                />
              );
            } else if (el.type === 'icon') {
              childUI = (
                <Feather
                  name={el.content}
                  size={el.width * scale}
                  color={el.style?.color || '#1A1C1C'}
                  style={{ textAlign: 'center' }}
                />
              );
            } else if (el.type === 'divider') {
              childUI = (
                <View
                  style={{
                    width: '100%',
                    height: el.height * scale,
                    backgroundColor: el.style?.color || '#e2e2e2',
                  }}
                />
              );
            } else if (el.type === 'shape') {
              childUI = (
                <View
                  style={{
                    width: el.content === 'triangle' ? 0 : '100%',
                    height: el.content === 'triangle' ? 0 : '100%',
                    backgroundColor: el.content === 'triangle' ? 'transparent' : (el.style?.color || '#1A1C1C'),
                    borderRadius: el.content === 'circle' ? 9999 : 0,
                    borderBottomWidth: el.content === 'triangle' ? el.height * scale : 0,
                    borderBottomColor: el.content === 'triangle' ? (el.style?.color || '#1A1C1C') : 'transparent',
                    borderLeftWidth: el.content === 'triangle' ? (el.width * scale) / 2 : 0,
                    borderLeftColor: 'transparent',
                    borderRightWidth: el.content === 'triangle' ? (el.width * scale) / 2 : 0,
                    borderRightColor: 'transparent',
                  }}
                />
              );
            }

            return (
              <DraggableElement
                key={el.id}
                element={el}
                isSelected={isSelected}
                scale={scale}
                isPreview={isPreview}
                onSelect={setSelectedElementId}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                {childUI}
              </DraggableElement>
            );
          })}
        </View>

        {/* ── Float Helper Buttons ── */}
        <View style={styles.workspaceFloaterRow}>
          <TouchableOpacity
            style={[styles.floaterBtn, showGrid && styles.floaterBtnActive, { backgroundColor: controlPanelBg }]}
            onPress={() => setShowGrid(!showGrid)}
          >
            <MaterialIcons name={showGrid ? 'grid-on' : 'grid-off'} size={20} color={showGrid ? COLORS.primary : (isDark ? '#e6e1e5' : '#555')} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.floaterBtn, isPreview && styles.floaterBtnActive, { backgroundColor: controlPanelBg }]}
            onPress={() => {
              setIsPreview(!isPreview);
              setSelectedElementId(null);
            }}
          >
            <Feather name={isPreview ? 'eye-off' : 'eye'} size={20} color={isPreview ? COLORS.primary : (isDark ? '#e6e1e5' : '#555')} />
          </TouchableOpacity>
        </View>

        {/* ── Floating Action Button (FAB) ── */}
        {!isPreview && !selectedElementId && (
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: isDark ? '#ffffff' : '#1a1c1c' }]}
            onPress={() => setAddSheetVisible(true)}
          >
            <Feather name="plus" size={28} color={isDark ? '#1a1c1c' : '#ffffff'} />
          </TouchableOpacity>
        )}
      </Pressable>

      {/* ── Selected Element Property Sheet (If Selected) ── */}
      {selectedElement && !isPreview && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.bottomControlPanel, { backgroundColor: controlPanelBg, borderTopColor: controlBorderCol }]}
        >
          {/* Header of editing panel */}
          <View style={styles.propertyHeaderRow}>
            <Text style={[styles.propertyPanelTitle, { color: labelTextColor }]}>
              Editing {selectedElement.type === 'qr' ? 'QR Code' : selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)}
            </Text>
            
            <View style={styles.propertyHeaderRight}>
              {/* Duplicate button */}
              <TouchableOpacity
                onPress={duplicateSelectedElement}
                style={styles.propertyHeaderIconBtn}
              >
                <Feather name="copy" size={18} color={labelTextColor} />
              </TouchableOpacity>
              
              {/* Delete button (matches reference trash icon) */}
              <TouchableOpacity
                onPress={deleteSelectedElement}
                style={styles.propertyHeaderIconBtn}
              >
                <Feather name="trash-2" size={18} color={COLORS.error} />
              </TouchableOpacity>
              
              {/* Close panel button */}
              <TouchableOpacity
                onPress={() => setSelectedElementId(null)}
                style={styles.propertyDeselectBtn}
              >
                <Feather name="x" size={18} color={isDark ? '#e6e1e5' : '#555'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sub-Tabs selector (matching toolbar styling in reference screen) */}
          <View style={[styles.subTabsContainer, { borderBottomColor: controlBorderCol }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subTabsScroll}>
              {selectedElement.type === 'text' && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'content' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('content')}
                >
                  <Feather name="edit-3" size={15} color={activePropTab === 'content' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'content' && { color: COLORS.primary }]}>Edit</Text>
                </TouchableOpacity>
              )}

              {selectedElement.type === 'text' && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'font' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('font')}
                >
                  <Feather name="type" size={15} color={activePropTab === 'font' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'font' && { color: COLORS.primary }]}>Font</Text>
                </TouchableOpacity>
              )}

              {selectedElement.type !== 'qr' && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'color' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('color')}
                >
                  <Feather name="droplet" size={15} color={activePropTab === 'color' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'color' && { color: COLORS.primary }]}>Color</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.subTabBtn, activePropTab === 'size' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                onPress={() => setActivePropTab('size')}
              >
                <Feather name="maximize-2" size={15} color={activePropTab === 'size' ? COLORS.primary : labelTextColor} />
                <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'size' && { color: COLORS.primary }]}>Size</Text>
              </TouchableOpacity>

              {selectedElement.type === 'text' && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'align' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('align')}
                >
                  <Feather name="align-left" size={15} color={activePropTab === 'align' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'align' && { color: COLORS.primary }]}>Format</Text>
                </TouchableOpacity>
              )}

              {(selectedElement.type === 'logo' || selectedElement.type === 'icon') && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'shape' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('shape')}
                >
                  <Feather name="grid" size={15} color={activePropTab === 'shape' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'shape' && { color: COLORS.primary }]}>Shape</Text>
                </TouchableOpacity>
              )}

              {selectedElement.type === 'qr' && (
                <TouchableOpacity
                  style={[styles.subTabBtn, activePropTab === 'link' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                  onPress={() => setActivePropTab('link')}
                >
                  <Feather name="link" size={15} color={activePropTab === 'link' ? COLORS.primary : labelTextColor} />
                  <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'link' && { color: COLORS.primary }]}>Link</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.subTabBtn, activePropTab === 'layer' && styles.subTabBtnActive, { borderColor: controlBorderCol }]}
                onPress={() => setActivePropTab('layer')}
              >
                <Feather name="layers" size={15} color={activePropTab === 'layer' ? COLORS.primary : labelTextColor} />
                <Text style={[styles.subTabLabelText, { color: labelTextColor }, activePropTab === 'layer' && { color: COLORS.primary }]}>Layer</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Active Tab Body */}
          <View style={styles.tabBodyContainer}>
            {/* CONTENT EDIT TAB */}
            {activePropTab === 'content' && selectedElement.type === 'text' && (
              <TextInput
                style={[styles.textInput, { color: labelTextColor, borderColor: controlBorderCol }]}
                value={selectedElement.content}
                onFocus={handleTextInputFocus}
                onChangeText={(val) => handleTextChange(selectedElement.id, val)}
                onBlur={() => handleTextInputBlur(selectedElement.id, selectedElement.content)}
                placeholder="Enter text..."
                placeholderTextColor={isDark ? '#888' : '#aaa'}
              />
            )}

            {/* LINK TAB (QR LINK) */}
            {activePropTab === 'link' && selectedElement.type === 'qr' && (
              <View style={{ width: '100%' }}>
                <Text style={[styles.tabSectionLabel, { color: labelTextColor }]}>Link URL / Text Data:</Text>
                <TextInput
                  style={[styles.textInput, { color: labelTextColor, borderColor: controlBorderCol }]}
                  value={selectedElement.content}
                  onFocus={handleTextInputFocus}
                  onChangeText={(val) => handleTextChange(selectedElement.id, val)}
                  onBlur={() => handleTextInputBlur(selectedElement.id, selectedElement.content)}
                  placeholder="https://..."
                />
              </View>
            )}

            {/* FONT SELECT TAB */}
            {activePropTab === 'font' && selectedElement.type === 'text' && (
              <View style={styles.fontListContainer}>
                {['System', 'Kalam', 'monospace'].map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[
                      styles.fontSelectorTag,
                      (selectedElement.style?.fontFamily === f || (f === 'System' && !selectedElement.style?.fontFamily)) && styles.fontSelectorTagActive,
                      { borderColor: controlBorderCol }
                    ]}
                    onPress={() => changeFontFamily(f)}
                  >
                    <Text style={[
                      styles.fontSelectorTagText,
                      { color: labelTextColor, fontFamily: f === 'monospace' ? (Platform.OS === 'ios' ? 'Courier' : 'monospace') : (f === 'Kalam' ? 'Kalam' : 'System') },
                      (selectedElement.style?.fontFamily === f || (f === 'System' && !selectedElement.style?.fontFamily)) && { color: COLORS.primary }
                    ]}>
                      {f}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* COLOR DOTS TAB */}
            {activePropTab === 'color' && selectedElement.type !== 'qr' && (() => {
              const parsedColor = parseColorToRGBA(selectedElement.style?.color);
              const updateChannel = (ch, val) => {
                const newRGBA = { ...parsedColor, [ch]: val };
                const newColorStr = `rgba(${Math.round(newRGBA.r)}, ${Math.round(newRGBA.g)}, ${Math.round(newRGBA.b)}, ${newRGBA.a.toFixed(2)})`;
                handleColorChange(selectedElement.id, newColorStr);
              };
              const handleSliderComplete = (ch, val) => {
                const newRGBA = { ...parsedColor, [ch]: val };
                const newColorStr = `rgba(${Math.round(newRGBA.r)}, ${Math.round(newRGBA.g)}, ${Math.round(newRGBA.b)}, ${newRGBA.a.toFixed(2)})`;
                handleStyleInputBlur(selectedElement.id, 'color', newColorStr);
              };

              return (
                <View style={{ width: '100%' }}>
                  <Text style={[styles.tabSectionLabel, { color: labelTextColor }]}>Color (Hex, RGB, RGBA):</Text>
                  <TextInput
                    style={[styles.textInput, { color: labelTextColor, borderColor: controlBorderCol, marginBottom: 12 }]}
                    value={selectedElement.style?.color || '#000000'}
                    onFocus={handleTextInputFocus}
                    onChangeText={(val) => handleColorChange(selectedElement.id, val)}
                    onBlur={() => handleStyleInputBlur(selectedElement.id, 'color', selectedElement.style?.color)}
                    placeholder="e.g. #FF0000, rgba(0,0,0,0.5)"
                    autoCapitalize="none"
                  />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.colorDotsRow, { marginBottom: 16 }]}>
                    {CURATED_COLORS.map((col) => (
                      <TouchableOpacity
                        key={col.hex}
                        style={[
                          styles.colorDot,
                          { backgroundColor: col.hex, borderWidth: 1, borderColor: '#ddd' },
                          selectedElement.style?.color === col.hex && styles.colorDotActive
                        ]}
                        onPress={() => changeElementColor(col.hex)}
                      />
                    ))}
                  </ScrollView>
                  
                  {/* RGBA Sliders */}
                  <View style={{ width: '100%', paddingHorizontal: 10 }}>
                    <Text style={{color: labelTextColor, fontSize: 12}}>Red: {Math.round(parsedColor.r)}</Text>
                    <CustomSlider
                      minimumValue={0} maximumValue={255} value={parsedColor.r}
                      onValueChange={(v) => updateChannel('r', v)}
                      onSlidingComplete={(v) => handleSliderComplete('r', v)}
                      minimumTrackTintColor="#FF3B30"
                    />
                    
                    <Text style={{color: labelTextColor, fontSize: 12, marginTop: 10}}>Green: {Math.round(parsedColor.g)}</Text>
                    <CustomSlider
                      minimumValue={0} maximumValue={255} value={parsedColor.g}
                      onValueChange={(v) => updateChannel('g', v)}
                      onSlidingComplete={(v) => handleSliderComplete('g', v)}
                      minimumTrackTintColor="#34C759"
                    />
                    
                    <Text style={{color: labelTextColor, fontSize: 12, marginTop: 10}}>Blue: {Math.round(parsedColor.b)}</Text>
                    <CustomSlider
                      minimumValue={0} maximumValue={255} value={parsedColor.b}
                      onValueChange={(v) => updateChannel('b', v)}
                      onSlidingComplete={(v) => handleSliderComplete('b', v)}
                      minimumTrackTintColor="#007AFF"
                    />
                    
                    <Text style={{color: labelTextColor, fontSize: 12, marginTop: 10}}>Opacity: {Math.round(parsedColor.a * 100)}%</Text>
                    <CustomSlider
                      minimumValue={0} maximumValue={1} value={parsedColor.a}
                      onValueChange={(v) => updateChannel('a', v)}
                      onSlidingComplete={(v) => handleSliderComplete('a', v)}
                      minimumTrackTintColor="#8E8E93"
                    />
                  </View>
                </View>
              );
            })()}

            {/* SIZE CONTROL TAB */}
            {activePropTab === 'size' && (
              <View style={styles.sizeControllerBox}>
                <Text style={[styles.tabSectionLabel, { color: labelTextColor }]}>Adjust Dimensions / Font Size</Text>
                <View style={styles.fontSizeControlBox}>
                  <TouchableOpacity
                    style={[styles.fontSizeBtn, { borderColor: controlBorderCol }]}
                    onPress={() => selectedElement.type === 'text' ? changeElementFontSize(-1) : changeElementDimensions(-5)}
                  >
                    <Feather name="minus" size={16} color={labelTextColor} />
                  </TouchableOpacity>
                  
                  <Text style={[styles.fontSizeText, { color: labelTextColor }]}>
                    {selectedElement.type === 'text' ? (selectedElement.style?.fontSize || 14) : Math.round(selectedElement.width)}
                  </Text>
                  
                  <TouchableOpacity
                    style={[styles.fontSizeBtn, { borderColor: controlBorderCol }]}
                    onPress={() => selectedElement.type === 'text' ? changeElementFontSize(1) : changeElementDimensions(5)}
                  >
                    <Feather name="plus" size={16} color={labelTextColor} />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ALIGN / FORMAT TAB */}
            {activePropTab === 'align' && selectedElement.type === 'text' && (
              <View style={styles.formatToolbarRow}>
                {/* Bold & Italic Toggles */}
                <View style={styles.formatToggleGroup}>
                  <TouchableOpacity
                    style={[styles.formatToggleBtn, selectedElement.style?.fontWeight === 'bold' && styles.formatToggleBtnActive, { borderColor: controlBorderCol }]}
                    onPress={changeTextWeight}
                  >
                    <Feather name="bold" size={15} color={selectedElement.style?.fontWeight === 'bold' ? COLORS.primary : labelTextColor} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.formatToggleBtn, selectedElement.style?.fontStyle === 'italic' && styles.formatToggleBtnActive, { borderColor: controlBorderCol }]}
                    onPress={changeTextStyle}
                  >
                    <Feather name="italic" size={15} color={selectedElement.style?.fontStyle === 'italic' ? COLORS.primary : labelTextColor} />
                  </TouchableOpacity>
                </View>

                {/* Alignment select group */}
                <View style={styles.alignToggleGroup}>
                  {['left', 'center', 'right'].map((align) => (
                    <TouchableOpacity
                      key={align}
                      style={[
                        styles.alignBtn,
                        selectedElement.style?.textAlign === align && styles.alignBtnActive,
                        { borderColor: controlBorderCol }
                      ]}
                      onPress={() => changeTextAlignment(align)}
                    >
                      <Feather name={`align-${align}`} size={15} color={selectedElement.style?.textAlign === align ? COLORS.primary : labelTextColor} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* SHAPE SELECT TAB */}
            {activePropTab === 'shape' && (selectedElement.type === 'logo' || selectedElement.type === 'icon') && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsScroll}>
                {(selectedElement.type === 'logo' ? LOGO_OPTIONS : ICON_OPTIONS).map((opt) => (
                  <TouchableOpacity
                    key={opt.icon}
                    style={[
                      styles.logoPresetBtn,
                      selectedElement.content === opt.icon && styles.logoPresetBtnActive,
                      { borderColor: controlBorderCol }
                    ]}
                    onPress={() => selectedElement.type === 'logo' ? changeLogoShape(opt.icon) : changeIconShape(opt.icon)}
                  >
                    <Feather name={opt.icon} size={20} color={selectedElement.content === opt.icon ? COLORS.primary : labelTextColor} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* LAYER ORDERING TAB */}
            {activePropTab === 'layer' && (
              <View style={styles.layersControlRow}>
                <TouchableOpacity
                  style={[styles.layerActionBtn, { borderColor: controlBorderCol }]}
                  onPress={sendSelectedBackward}
                >
                  <Feather name="chevrons-down" size={16} color={labelTextColor} />
                  <Text style={[styles.layerActionText, { color: labelTextColor }]}>Send Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.layerActionBtn, { borderColor: controlBorderCol }]}
                  onPress={bringSelectedForward}
                >
                  <Feather name="chevrons-up" size={16} color={labelTextColor} />
                  <Text style={[styles.layerActionText, { color: labelTextColor }]}>Bring Front</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      )}

      {/* ── Card Settings / Templates Selector (If No Element Selected) ── */}
      {!selectedElementId && !isPreview && (
        <View style={[styles.bottomControlPanel, { backgroundColor: controlPanelBg, borderTopColor: controlBorderCol }]}>
          <View style={styles.canvasBgrow}>
            <Text style={[styles.colorPickerLabel, { color: labelTextColor }]}>Card Bg:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.colorDotsRow}>
              {CARD_BACKGROUND_COLORS.map((col) => (
                <TouchableOpacity
                  key={col.hex}
                  style={[
                    styles.colorDot,
                    { backgroundColor: col.hex, borderWidth: 1, borderColor: '#ccc' },
                    cardBgColor === col.hex && styles.colorDotActive
                  ]}
                  onPress={() => {
                    pushState(elements, col.hex, currentTemplate);
                  }}
                />
              ))}
            </ScrollView>
          </View>
          <Text style={[styles.hintTextText, { color: isDark ? '#888' : '#777' }]}>
            Tap FAB (+) to add elements, or select an element to style it.
          </Text>
        </View>
      )}

      {/* ── Add Elements Bottom Sheet Modal (10 items matching reference) ── */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addSheetVisible}
        onRequestClose={() => setAddSheetVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setAddSheetVisible(false)} />
        <View style={[styles.modalContentSheet, { backgroundColor: controlPanelBg }]}>
          <View style={styles.sheetHandle} />
          
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: labelTextColor }]}>Add Elements</Text>
            <TouchableOpacity onPress={() => setAddSheetVisible(false)} style={styles.sheetCloseBtn}>
              <Feather name="x" size={20} color={labelTextColor} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetScrollView} contentContainerStyle={styles.sheetGridContainer}>
            {/* 1. Text */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={addTextElement}>
              <View style={[styles.sheetIconCircle, { backgroundColor: COLORS.primaryContainer }]}>
                <Feather name="type" size={24} color={COLORS.onPrimaryContainer} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Text</Text>
            </TouchableOpacity>

            {/* 2. Logo */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={addLogoElement}>
              <View style={[styles.sheetIconCircle, { backgroundColor: COLORS.primaryContainer }]}>
                <Feather name="star" size={24} color={COLORS.onPrimaryContainer} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Logo</Text>
            </TouchableOpacity>

            {/* 3. QR Code */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={addQRcodeElement}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <MaterialIcons name="qr-code-2" size={24} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>QR Code</Text>
            </TouchableOpacity>

            {/* 4. Phone Icon */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addContactPair('phone', 'phone')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="phone" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Phone</Text>
            </TouchableOpacity>

            {/* 5. Email Icon */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addContactPair('mail', 'email')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="mail" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Email</Text>
            </TouchableOpacity>

            {/* 6. Website Icon */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addContactPair('globe', 'website')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="globe" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Website</Text>
            </TouchableOpacity>

            {/* 7. Social Icon */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addContactPair('share-2', 'social')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="share-2" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Social</Text>
            </TouchableOpacity>

            {/* 8. Office Address Location Icon */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addContactPair('map-pin', 'address')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: COLORS.primaryContainer }]}>
                <Feather name="map-pin" size={22} color={COLORS.onPrimaryContainer} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Office Address</Text>
            </TouchableOpacity>

            {/* 9. Rectangle */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addShapeElement('rectangle')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="square" size={22} color={labelTextColor} style={{ transform: [{ scaleX: 1.5 }] }} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Rectangle</Text>
            </TouchableOpacity>
            
            {/* 10. Square */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addShapeElement('square')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="square" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Square</Text>
            </TouchableOpacity>

            {/* 11. Circle */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addShapeElement('circle')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="circle" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Circle</Text>
            </TouchableOpacity>

            {/* 12. Triangle */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={() => addShapeElement('triangle')}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="triangle" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Triangle</Text>
            </TouchableOpacity>

            {/* 10. Divider Line */}
            <TouchableOpacity style={styles.sheetGridItem} onPress={addDividerElement}>
              <View style={[styles.sheetIconCircle, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                <Feather name="minus" size={22} color={labelTextColor} />
              </View>
              <Text style={[styles.sheetItemText, { color: labelTextColor }]}>Divider</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* ── Success Checkmark Scale-In Overlay ── */}
      {showSaveAnimation && (
        <View style={styles.successOverlay}>
          <Animated.View
            style={[
              styles.successBox,
              {
                opacity: saveAnimOpacity,
                transform: [{ scale: saveAnimScale }]
              }
            ]}
          >
            <Feather name="check-circle" size={60} color="#506448" />
            <Text style={styles.successText}>Design Saved!</Text>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Component Styling System ───────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontFamily: getGlobalFontFamily(),
    fontSize: 20,
    fontWeight: '700',
  },
  headerRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  disabledBtn: {
    opacity: 0.35,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  templateContainer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  controlSectionTitle: {
    fontSize: 12,
    fontFamily: getGlobalFontFamily(),
    fontWeight: '700',
    marginBottom: 4,
    opacity: 0.8,
  },
  templateScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  templateTagBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  templateTagBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(80, 100, 72, 0.05)',
  },
  templateTagText: {
    fontSize: 12,
    fontFamily: getGlobalFontFamily(),
    fontWeight: '600',
  },
  workspaceContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    position: 'relative',
  },
  canvasCard: {
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  emptyPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 1,
  },
  emptyAddBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  emptyText: {
    fontFamily: getGlobalFontFamily(),
    fontSize: 14,
    color: '#747870',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  gridLineCol: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  gridLineRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  draggableOuter: {
    position: 'absolute',
  },
  draggableInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedBorder: {
    borderColor: '#1a1c1c',
    borderStyle: 'dashed',
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  resizeHandle: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#1a1c1c',
    borderRadius: 3,
  },
  handleNW: {
    top: -4,
    left: -4,
  },
  handleNE: {
    top: -4,
    right: -4,
  },
  handleSW: {
    bottom: -4,
    left: -4,
  },
  handleSE: {
    bottom: -4,
    right: -4,
  },
  qrImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  workspaceFloaterRow: {
    flexDirection: 'row',
    gap: 12,
    position: 'absolute',
    bottom: 16,
    left: 16,
    zIndex: 10,
  },
  floaterBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  floaterBtnActive: {
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    zIndex: 10,
  },
  bottomControlPanel: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
  },
  propertyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  propertyPanelTitle: {
    fontSize: 13,
    fontFamily: getGlobalFontFamily(),
    fontWeight: '700',
    opacity: 0.7,
  },
  propertyHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  propertyHeaderIconBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyDeselectBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTabsContainer: {
    borderBottomWidth: 1,
    paddingBottom: 4,
    marginBottom: 10,
  },
  subTabsScroll: {
    gap: 12,
  },
  subTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  subTabBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(80, 100, 72, 0.06)',
  },
  subTabLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tabBodyContainer: {
    minHeight: 60,
    justifyContent: 'center',
  },
  tabSectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    opacity: 0.8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    width: '100%',
  },
  fontListContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  fontSelectorTag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  fontSelectorTagActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(80, 100, 72, 0.05)',
  },
  fontSelectorTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sizeControllerBox: {
    width: '100%',
  },
  fontSizeControlBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fontSizeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeText: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 30,
    textAlign: 'center',
  },
  formatToolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  formatToggleGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  formatToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formatToggleBtnActive: {
    backgroundColor: 'rgba(80, 100, 72, 0.08)',
    borderColor: COLORS.primary,
  },
  alignToggleGroup: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
  },
  alignBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alignBtnActive: {
    backgroundColor: 'rgba(80, 100, 72, 0.08)',
    borderColor: COLORS.primary,
  },
  presetsScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  logoPresetBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPresetBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(80, 100, 72, 0.08)',
  },
  layersControlRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  layerActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  layerActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  colorDotActive: {
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    transform: [{ scale: 1.15 }],
  },
  colorDotsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  colorPickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 8,
  },
  canvasBgrow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  hintTextText: {
    fontSize: 11,
    fontFamily: getGlobalFontFamily(),
    opacity: 0.6,
  },

  // ─── Modal Sheet Add Elements ───
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContentSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '65%',
    elevation: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 16,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ccc',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: getGlobalFontFamily(),
    fontSize: 20,
    fontWeight: '700',
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScrollView: {
    paddingHorizontal: 16,
  },
  sheetGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingBottom: 16,
  },
  sheetGridItem: {
    width: '25%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  sheetIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  sheetItemText: {
    fontSize: 10,
    fontFamily: getGlobalFontFamily(),
    fontWeight: '600',
    textAlign: 'center',
  },

  // ─── Background Decorations ───
  corpSidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 15,
  },
  creativeDecoTR: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 80,
    height: 80,
    borderRadius: 40,
    opacity: 0.35,
  },
  creativeDecoBL: {
    position: 'absolute',
    bottom: -20,
    left: -20,
    width: 60,
    height: 60,
    borderRadius: 30,
    opacity: 0.35,
  },
  modernSidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studioSkewDeco: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 110,
    height: '100%',
    opacity: 0.35,
    transform: [{ skewX: '-20deg' }, { translateX: 25 }],
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  successBox: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  successText: {
    fontFamily: getGlobalFontFamily(),
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1c1c',
    marginTop: 12,
  },
});
