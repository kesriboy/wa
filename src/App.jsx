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
  Space, 
  Popconfirm, 
  Tag,
  message
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  DollarOutlined,
  RedEnvelopeOutlined,
  BarChartOutlined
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
  const [activeTab, setActiveTab] = useState('add');

  useEffect(() => {
    const savedRecords = localStorage.getItem('accountant_records');
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('accountant_records', JSON.stringify(records));
  }, [records]);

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
            <Card title="添加记录" extra={<PlusOutlined />}>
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