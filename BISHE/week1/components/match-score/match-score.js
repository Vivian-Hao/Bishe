// components/match-score/match-score.js
Component({
  properties: {
    score: {
      type: Number,
      value: 0,
      observer: 'updateDisplay'
    },
    showDetails: {
      type: Boolean,
      value: false
    },
    breakdown: {
      type: Object,
      value: null
    },
    size: {
      type: String,
      value: 'normal' // 'small', 'normal', 'large'
    }
  },

  data: {
    color: '#4CAF50',
    description: '匹配度',
    animatedScore: 0
  },

  lifetimes: {
    attached() {
      this.animateScore();
    }
  },

  methods: {
    updateDisplay(score) {
      let color, description;
      
      if (score >= 85) {
        color = '#4CAF50'; // 绿色
        description = '高度匹配';
      } else if (score >= 70) {
        color = '#2196F3'; // 蓝色
        description = '良好匹配';
      } else if (score >= 50) {
        color = '#FF9800'; // 橙色
        description = '一般匹配';
      } else {
        color = '#9E9E9E'; // 灰色
        description = '低度匹配';
      }
      
      this.setData({ color, description });
    },
    
    animateScore() {
      const score = this.properties.score;
      if (score <= 0) return;
      
      const duration = 800;
      const steps = 40;
      const stepValue = score / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += stepValue;
        if (current >= score) {
          current = score;
          clearInterval(timer);
        }
        this.setData({ animatedScore: Math.round(current) });
      }, duration / steps);
    },
    
    onTap() {
      if (this.properties.showDetails && this.properties.breakdown) {
        this.triggerEvent('showbreakdown', {
          score: this.properties.score,
          breakdown: this.properties.breakdown
        });
      }
    }
  }
});