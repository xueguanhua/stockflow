import { Modal, Form, InputNumber, Button, Space, message } from 'antd';
import { Sector, SectorData } from '../types';

interface DataEntryModalProps {
  sector: Sector | null;
  onSave: (sectorId: string, data: Partial<SectorData>) => void;
  onClose: () => void;
}

export function DataEntryModal({ sector, onSave, onClose }: DataEntryModalProps) {
  const [form] = Form.useForm();

  if (!sector) return null;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      onSave(sector.id, values);
      message.success('数据已保存');
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  return (
    <Modal
      title={`录入数据 - ${sector.name}`}
      open={true}
      onCancel={onClose}
      footer={
        <Space>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" onClick={handleSubmit}>
            保存
          </Button>
        </Space>
      }
      width={420}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          changePercent: sector.data.changePercent,
          volume: sector.data.volume,
          netFlow: sector.data.netFlow,
          turnoverRate: sector.data.turnoverRate,
          leaderChange: sector.data.leaderChange,
        }}
        style={{ marginTop: 20 }}
      >
        <Form.Item
          name="changePercent"
          label="涨跌幅 (%)"
          rules={[{ required: true, message: '请输入涨跌幅' }]}
        >
          <InputNumber step={0.01} style={{ width: '100%', height: 40 }} placeholder="如: 2.35" />
        </Form.Item>

        <Form.Item
          name="volume"
          label="成交量 (万)"
          rules={[{ required: true, message: '请输入成交量' }]}
        >
          <InputNumber step={1} style={{ width: '100%', height: 40 }} placeholder="如: 5000" />
        </Form.Item>

        <Form.Item
          name="netFlow"
          label="资金净流入 (万)"
          rules={[{ required: true, message: '请输入资金净流入' }]}
        >
          <InputNumber step={1} style={{ width: '100%', height: 40 }} placeholder="正数流入，负数流出" />
        </Form.Item>

        <Form.Item
          name="turnoverRate"
          label="换手率 (%)"
          rules={[{ required: true, message: '请输入换手率' }]}
        >
          <InputNumber step={0.01} style={{ width: '100%', height: 40 }} placeholder="如: 3.25" />
        </Form.Item>

        <Form.Item
          name="leaderChange"
          label="龙头股涨跌幅 (%)"
          rules={[{ required: true, message: '请输入龙头股涨跌幅' }]}
        >
          <InputNumber step={0.01} style={{ width: '100%', height: 40 }} placeholder="如: 5.50" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
