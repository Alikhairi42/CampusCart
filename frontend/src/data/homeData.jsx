export const showcaseImages = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800",
    title: "Premium Tech",
    colSpan: "col-span-1 md:col-span-2",
    rowSpan: "row-span-2"
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=600",
    title: "Designer Footwear",
    colSpan: "col-span-1",
    rowSpan: "row-span-1"
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&q=80&w=600",
    title: "Athletic Gear",
    colSpan: "col-span-1",
    rowSpan: "row-span-1"
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800",
    title: "Audio Experiences",
    colSpan: "col-span-1 md:col-span-2",
    rowSpan: "row-span-1"
  }
];

import { Plane, Sprout, Coffee } from 'lucide-react';
import React from 'react';

export const featuresData = [
  {
    icon: <Plane size={28} />,
    title: 'Sell anywhere, easily',
    description: 'Don\'t let borders or currencies hold you back. We built a system that translates and converts everything behind the scenes, so selling globally feels just like selling next door.',
    num: '01'
  },
  {
    icon: <Sprout size={28} />,
    title: 'Grow at your own pace',
    description: 'Whether you\'re just starting out from your bedroom or scaling a massive warehouse, we give you the exact tools you need to find the right buyers without the headache.',
    num: '02'
  },
  {
    icon: <Coffee size={28} />,
    title: 'Zero wasted time',
    description: 'Time is money. We\'ve cut out every unnecessary click, automated the boring stuff, and made checkout so fast your customers won\'t have time to second guess.',
    num: '03'
  }
];
