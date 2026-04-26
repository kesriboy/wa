import React, { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  DatePicker,
  Table,
  Statistic,
  Row,
  Col,
  Popconfirm,
  Tag,
  message,
  Badge
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  DollarOutlined,
  RedEnvelopeOutlined,
  BarChartOutlined,
  AudioOutlined,
  AudioMutedOutlined,
  RobotOutlined
} from '@ant-design/icons';

const { Header, Content } = Layout;
const { Option } = Select;

const CATEGORIES = {
  expense: ['餐饮', '交通', '购物', '娱乐', '居住', '教育', '医疗', '其他'],
  income: ['工资', '奖金', '投资', '兼职', '其他']
};

function App() {
  const [records, setRecords] = useState([]);
  const [form] = Form.useForm();
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const savedRecords = localStorage.getItem('accountant_records');
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'zh-CN';

      recognitionInstance.onstart = () => {
        setIsListening(true);
        message.info('开始语音识别，请说话...');
      };

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setVoiceText(transcript);
        parseVoiceCommand(transcript);
      };

      recognitionInstance.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'no-speech') {
          message.warning('未检测到语音，请重试');
        } else if (event.error === 'not-allowed') {
          message.error('麦克风权限被拒绝，请在浏览器设置中允许使用麦克风');
        } else {
          message.error('语音识别出错，请重试');
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    } else {
      message.warning('您的浏览器不支持语音识别功能，请使用 Chrome 或 Edge 浏览器');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('accountant_records', JSON.stringify(records));
  }, [records]);

  const parseVoiceCommand = (text) => {
    const lowerText = text.toLowerCase();

    if (lowerText.includes('支出') || lowerText.includes('花费') || lowerText.includes('用了')) {
      const amount = extractAmount(text);
      if (amount) {
        const category = extractCategory(text, 'expense');
        const note = extractNote(text);
        addVoiceRecord('expense', amount, category, note);
      } else {
        message.error('未能识别金额，请说"支出XX元"');
      }
    } else if (lowerText.includes('收入') || lowerText.includes('进账') || lowerText.includes('收到')) {
      const amount = extractAmount(text);
      if (amount) {
        const category = extractCategory(text, 'income');
        const note = extractNote(text);
        addVoiceRecord('income', amount, category, note);
      } else {
        message.error('未能识别金额，请说"收入XX元"');
      }
    } else {
      const amount = extractAmount(text);
      if (amount) {
        message.info('请说明是收入还是支出，例如"支出50元餐饮"');
      } else {
        message.error('未能理解语音内容，请说"支出100元"或"收入500元"');
      }
    }
  };

  const extractAmount = (text) => {
    const patterns = [
      /(\d+(?:\.\d{1,2})?)\s*(?:元|块|块线)?/,
      /(?:花了|用了|收入|进账|收到)\s*(\d+(?:\.\d{1,2})?)/,
      /(\d+(?:\.\d{1,2})?)/
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return parseFloat(match[1]);
      }
    }
    return null;
  };

  const extractCategory = (text, type) => {
    const categories = CATEGORIES[type];

    for (const category of categories) {
      if (text.includes(category)) {
        return category;
      }
    }

    return categories[categories.length - 1];
  };

  const extractNote = (text) => {
    const patterns = [
      /(?:买|用于|做|花).*?$/,
      /(?:备注|说明).*?$/,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[0].replace(/[支出收入花费]/g, '').trim();
      }
    }

    const stopWords = ['元', '块', '支出', '收入', '花费', '用了', '买了', ...CATEGORIES.expense, ...CATEGORIES.income];
    let note = text;
    stopWords.forEach(word => {
      note = note.replace(new RegExp(word, 'g'), '');
    });
    return note.trim() || undefined;
  };

  const addVoiceRecord = (type, amount, category, note) => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];

    const newRecord = {
      id: Date.now(),
      type,
      amount,
      category,
      date: dateStr,
      note: note || '语音记账',
      createdAt: new Date().toISOString()
    };

    setRecords([newRecord, ...records]);
    message.success(`语音记账成功：${type === 'income' ? '收入' : '支出'} ${amount.toFixed(2)} 元`);
    setVoiceText('');
  };

  const handleVoiceClick = () => {
    if (!recognition) {
      message.warning('您的浏览器不支持语音识别功能');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      setVoiceText('');
      recognition.start();
    }
  };

  const handleAddRecord = (values) => {
    const newRecord = {
      id: Date.now(),
      ...values,
      date: values.date.format('YYYY-MM-DD'),
      createdAt: new Date().toISOString()
    };
    setRecords([newRecord, ...records]);
    form.resetFields();
    message.success('记录添加成功！');
  };

  const handleDeleteRecord = (id) => {
    setRecords(records.filter(record => record.id !== id));
    message.success('记录删除成功！');
  };

  const calculateStats = () => {
    const stats = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0
    };

    records.forEach(record => {
      if (record.type === 'income') {
        stats.totalIncome += record.amount;
      } else {
        stats.totalExpense += record.amount;
      }
    });

    stats.balance = stats.totalIncome - stats.totalExpense;
    return stats;
  };

  const stats = calculateStats();

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type) => (
        <Tag color={type === 'income' ? 'green' : 'red'}>
          {type === 'income' ? '收入' : '支出'}
        </Tag>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount, record) => (
        <span style={{ color: record.type === 'income' ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
          {record.type === 'income' ? '+' : '-'}{amount.toFixed(2)}
        </span>
      ),
    },
    {
      title: '备注',
      dataIndex: 'note',
      key: 'note',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDeleteRecord(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px'
      }}>
        <h1 style={{ color: 'white', margin: 0, fontSize: '24px' }}>
          <DollarOutlined style={{ marginRight: '10px' }} />
          记账软件
        </h1>
      </Header>
      <Content style={{ padding: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="总收入"
                value={stats.totalIncome}
                precision={2}
                valueStyle={{ color: '#52c41a' }}
                prefix={<RedEnvelopeOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="总支出"
                value={stats.totalExpense}
                precision={2}
                valueStyle={{ color: '#ff4d4f' }}
                prefix={<DollarOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="结余"
                value={stats.balance}
                precision={2}
                valueStyle={{ color: stats.balance >= 0 ? '#52c41a' : '#ff4d4f' }}
                prefix={<BarChartOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
          <Col xs={24} lg={8}>
            <Card
              title="添加记录"
              extra={
                <Badge dot={isListening}>
                  <Button
                    type={isListening ? 'primary' : 'default'}
                    danger={isListening}
                    icon={isListening ? <AudioMutedOutlined /> : <AudioOutlined />}
                    onClick={handleVoiceClick}
                  >
                    {isListening ? '停止' : '语音记账'}
                  </Button>
                </Badge>
              }
            >
              {voiceText && (
                <Card size="small" style={{ marginBottom: 16, background: '#f0f0f0' }}>
                  <p style={{ margin: 0 }}>
                    <RobotOutlined style={{ marginRight: 8 }} />
                    <strong>识别结果：</strong>{voiceText}
                  </p>
                </Card>
              )}
              <Form
                form={form}
                layout="vertical"
                onFinish={handleAddRecord}
                initialValues={{ type: 'expense', date: null }}
              >
                <Form.Item
                  name="type"
                  label="类型"
                  rules={[{ required: true, message: '请选择类型' }]}
                >
                  <Select>
                    <Option value="expense">支出</Option>
                    <Option value="income">收入</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="category"
                  label="分类"
                  rules={[{ required: true, message: '请选择分类' }]}
                >
                  <Select>
                    {form.getFieldValue('type') === 'expense'
                      ? CATEGORIES.expense.map(cat => <Option key={cat} value={cat}>{cat}</Option>)
                      : CATEGORIES.income.map(cat => <Option key={cat} value={cat}>{cat}</Option>)
                    }
                  </Select>
                </Form.Item>

                <Form.Item
                  name="amount"
                  label="金额"
                  rules={[{ required: true, message: '请输入金额' }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    precision={2}
                    placeholder="请输入金额"
                  />
                </Form.Item>

                <Form.Item
                  name="date"
                  label="日期"
                  rules={[{ required: true, message: '请选择日期' }]}
                >
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>

                <Form.Item
                  name="note"
                  label="备注"
                >
                  <Input.TextArea rows={3} placeholder="请输入备注（可选）" />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" block icon={<PlusOutlined />}>
                    添加记录
                  </Button>
                </Form.Item>
              </Form>

              <div style={{ marginTop: 16, padding: '12px', background: '#e6f7ff', borderRadius: '8px', fontSize: '13px' }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
                  <RobotOutlined style={{ marginRight: 6 }} />
                  语音记账示例：
                </p>
                <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
                  <li>"支出50元餐饮"</li>
                  <li>"收入8000元工资"</li>
                  <li>"花了100块买书"</li>
                  <li>"进账2000奖金"</li>
                </ul>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={16}>
            <Card title="账单记录">
              <Table
                columns={columns}
                dataSource={records}
                rowKey="id"
                pagination={{ pageSize: 10 }}
                locale={{ emptyText: '暂无记录，快来添加第一笔账单吧！' }}
              />
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}

export default App;