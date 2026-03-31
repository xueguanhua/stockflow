import { Modal, Form, InputNumber, Slider, Button, Space, message } from 'antd';
import { useSector } from '../context/SectorContext';
import { RotationRules } from '../types';

export function RulesPanel() {
  const { state, setRules } = useSector();
  const [form] = Form.useForm();

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setRules(values as RotationRules);
      message.success('规则已保存');
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  return (
    <>
      <Button
        onClick={() => {
          form.setFieldsValue(state.rules);
          Modal.confirm({
            title: '轮动规则设置',
            icon: null,
            content: (
              <Form form={form} layout="vertical" style={{ marginTop: '20px' }}>
                <Form.Item
                  name="overboughtThreshold"
                  label="涨多预警阈值 (%)"
                  extra="超过此值标记为涨多，注意回调风险"
                >
                  <Slider min={1} max={20} />
                  <InputNumber min={1} max={20} style={{ width: '100%', marginTop: 8 }} />
                </Form.Item>

                <Form.Item
                  name="oversoldThreshold"
                  label="超卖预警阈值 (%)"
                  extra="低于此值标记为超卖，可能存在反弹机会"
                >
                  <Slider min={-20} max={-1} />
                  <InputNumber min={-20} max={-1} style={{ width: '100%', marginTop: 8 }} />
                </Form.Item>

                <Form.Item
                  name="flowThreshold"
                  label="大额资金阈值 (万)"
                  extra="超过此值标记为大额资金流动"
                >
                  <InputNumber min={1000} max={100000} step={1000} style={{ width: '100%' }} />
                </Form.Item>
              </Form>
            ),
            footer: (
              <Space>
                <Button onClick={() => Modal.destroyAll()}>取消</Button>
                <Button type="primary" onClick={handleSave} style={{ background: '#722ed1' }}>
                  保存设置
                </Button>
              </Space>
            ),
            width: 450,
            centered: true,
          });
        }}
        style={{
          background: '#24253a',
          color: '#a1a1aa',
          border: '1px solid #3d3f5c',
        }}
      >
        轮动规则
      </Button>
    </>
  );
}
