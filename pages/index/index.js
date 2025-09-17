Page({
  data: {
    units: ['片', '颗', '包', '毫升', '瓶', '克'],
    medicines: [],
    times: [],
    currentMedicine: {
      name: '',
      amount: '',
      unit: '片'
    }
  },
  
  // 输入变化处理
  inputChange: function(e) {
    const {field} = e.currentTarget.dataset
    this.setData({
      [`currentMedicine.${field}`]: e.detail.value
    })
  },
  
  // 添加药物
  addMedicine: function() {
    if (!this.data.currentMedicine.name || !this.data.currentMedicine.amount) {
      wx.showToast({ title: '请填写完整药物信息', icon: 'none' })
      return
    }
    
    this.setData({
      medicines: [...this.data.medicines, {...this.data.currentMedicine}],
      currentMedicine: {
        name: '',
        amount: '',
        unit: '片'
      }
    })
  },
  
  // 时间选择变化
  timeChange: function(e) {
    this.setData({
      selectedTime: e.detail.value
    })
  },
  
  // 添加时间
  addTime: function() {
    if (!this.data.selectedTime) {
      wx.showToast({ title: '请选择时间', icon: 'none' })
      return
    }
    
    this.setData({
      times: [...this.data.times, this.data.selectedTime],
      selectedTime: null
    })
  },
  
  // 确认设置
  confirm: function() {
    if (this.data.medicines.length === 0 || this.data.times.length === 0) {
      wx.showToast({ title: '请添加至少一种药物和一个提醒时间', icon: 'none' })
      return
    }
    
    wx.setStorageSync('reminders', {
      medicines: this.data.medicines,
      times: this.data.times
    })
    
    wx.showToast({ title: '设置已保存', icon: 'success' })
  }
})