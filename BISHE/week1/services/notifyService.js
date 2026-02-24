// services/notifyService.js

/**
 * 通知服务
 */
class NotifyService {
  constructor() {
    this.notifications = [];
  }

  /**
   * 发送订单创建通知
   */
  sendOrderCreated(order) {
    console.log(`[通知] 新订单创建: ${order.orderNo} - ${order.subject}`);
    
    this.notifications.push({
      id: `notify_${Date.now()}`,
      type: 'order_created',
      title: '新订单通知',
      content: `您有一个新的${order.subject}课程订单`,
      data: { orderId: order.id },
      recipient: { userId: order.teacherId, role: 'teacher' },
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  /**
   * 发送订单状态变更通知
   */
  sendOrderStatusChanged(order, oldStatus, newStatus) {
    const statusMap = {
      pending: '待支付',
      paid: '已支付',
      confirmed: '已确认',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消'
    };
    
    console.log(`[通知] 订单状态变更: ${order.orderNo} ${statusMap[oldStatus]} -> ${statusMap[newStatus]}`);
    
    // 根据状态决定接收者
    let recipient, content;
    
    switch(newStatus) {
      case 'paid':
        recipient = { userId: order.teacherId, role: 'teacher' };
        content = `学生已支付订单 ${order.orderNo}`;
        break;
      case 'confirmed':
        recipient = { userId: order.studentId, role: 'student' };
        content = `教师已确认订单 ${order.orderNo}`;
        break;
      case 'completed':
        // 双方都通知
        this.notifications.push(
          {
            id: `notify_${Date.now()}_t`,
            type: 'order_completed',
            title: '课程完成',
            content: `课程已完成，可邀请学生评价`,
            data: { orderId: order.id },
            recipient: { userId: order.teacherId, role: 'teacher' },
            read: false,
            createdAt: new Date().toISOString()
          },
          {
            id: `notify_${Date.now()}_s`,
            type: 'order_completed',
            title: '课程完成',
            content: `课程已完成，请给老师评价`,
            data: { orderId: order.id },
            recipient: { userId: order.studentId, role: 'student' },
            read: false,
            createdAt: new Date().toISOString()
          }
        );
        return;
      default:
        recipient = { 
          userId: newStatus === 'cancelled' ? order.teacherId : order.studentId, 
          role: newStatus === 'cancelled' ? 'teacher' : 'student' 
        };
        content = `订单 ${order.orderNo} 状态已更新`;
    }
    
    this.notifications.push({
      id: `notify_${Date.now()}`,
      type: 'order_status_changed',
      title: '订单状态更新',
      content,
      data: { orderId: order.id, oldStatus, newStatus },
      recipient,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  /**
   * 获取用户通知
   */
  getUserNotifications(userId, role = 'student') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const userNotifies = this.notifications
          .filter(n => n.recipient.userId === userId && n.recipient.role === role)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        resolve({
          success: true,
          data: userNotifies,
          unreadCount: userNotifies.filter(n => !n.read).length
        });
      }, 200);
    });
  }

  /**
   * 标记为已读
   */
  markAsRead(notificationId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const notify = this.notifications.find(n => n.id === notificationId);
        if (notify) {
          notify.read = true;
          resolve({ success: true });
        } else {
          resolve({ success: false, message: '通知不存在' });
        }
      }, 200);
    });
  }
}

export default new NotifyService();