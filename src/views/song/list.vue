<template>
    <div>
        <p>
            <!-- v-model="name"绑定了变量name -->
            <el-input v-model="name" placeholder="请输入关键字" clearable style="width: 300px;"></el-input>
            <el-button type="success" @click="query">查询</el-button>
            <el-button type="primary" @click="handleAdd">新增</el-button>
        </p>
        <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="id" label="编号" width="180">
            </el-table-column>
            <el-table-column prop="name" label="名称" width="180">
            </el-table-column>
            <el-table-column prop="singerName" label="歌手">
            </el-table-column>
            <el-table-column prop="pic" label="图片">
                <template slot-scope="scope">
                    <img :src="getImageUrl(scope.row.pic)" style="width: 80px;height: 80px;" />
                </template>
            </el-table-column>、
            <el-table-column prop="createTime" label="发行时间">
            </el-table-column>
            <!-- 字段列 -->
            <el-table-column label="操作">
                <!-- 模板 -->
                <template slot-scope="scope">
                    <!-- 按钮 -->
                    <el-button size="mini" @click="handleEdit(scope.$index, scope.row)">修改</el-button>
                    <el-popconfirm title="这是一段内容确定删除吗？" @confirm="handleDelete(scope.$index, scope.row)">
                        <el-button size="mini" slot="reference" type="danger">删除</el-button>
                    </el-popconfirm>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="pageNum"
            :page-sizes="[4, 10, 20, 50]" :page-size="size" layout="total, sizes, prev, pager, next, jumper"
            :total="total">
        </el-pagination>

        <!-- 对话框 -->
        <el-dialog title="提示" :visible.sync="dialogVisible" width="800px" :before-close="handleClose">
            <!-- :model="form" 绑定了某个对象 -->
            <el-form ref="form" :model="form" label-width="80px">
                <el-form-item label="图片">
                    <!-- 上传组件 -->
                    <el-upload class="avatar-uploader" action="http://localhost:8085/music/file/songPic/upload"
                        :show-file-list="false" :on-success="handleAvatarSuccess" :before-upload="beforeAvatarUpload">
                        <img v-if="imageUrl" :src="imageUrl" class="avatar">
                        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                    </el-upload>
                </el-form-item>
                <el-form-item label="文件">
                    <!-- 上传音乐 -->
                    <el-upload class="upload-demo" action="http://localhost:8085/music/file/music/upload"
                        :file-list="fileList" :on-success="handleUploadMusicSuccess">
                        <el-button size="small" type="primary">上传音乐</el-button>
                    </el-upload>
                </el-form-item>
                <el-form-item label="名称">
                    <el-input v-model="form.name"></el-input>
                </el-form-item>
                <el-form-item label="歌手">
                    <el-select v-model="form.singerId" placeholder="请选择歌手" style="width: 100%;">
                        <el-option v-for="item in singerOptions" :key="item.value" :label="item.label"
                            :value="item.value">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="专辑">
                    <el-input v-model="form.introduction"></el-input>
                </el-form-item>
                <el-form-item label="歌词">
                    <el-input type="textarea" autosize v-model="form.lyric"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="submit">确 定</el-button>
            </span>
        </el-dialog>

    </div>
</template>


<script>
import request from '../../utils/request';

export default {
    //数据集
    data() {
        return {
            tableData: [],
            dialogVisible: false,
            name: '',
            pageNum: 1,
            size: 4,
            total: 0,
            imageUrl: '',
            // 歌手选择列表
            singerOptions: [],
            form: {
                id: '',
                singerId: '',
                name: '',
                introduction: '',
                pic: '',
                url: '',
                lyric: '',
            },
            // 上传音乐文件列表
            fileList: []
        }
    },
    //生命周期【不同时机的触发函数、created：vue对象创建完成后触发的时机】
    created: function () {
        //发起查询请求
        this.query();
        // 获取歌手列表
        this.queryAllSingers();
    },
    //函数集
    methods: {
        // 获取所有歌手列表
        queryAllSingers() {
            request.get('/singer/listALL').then((res) => {
                console.log(res);
                // 给singerOptions赋值
                this.singerOptions = res.list && res.list.map(singer => ({
                    value: singer.id,
                    label: singer.name
                }));
            });
        },
        //用于拼接完整的图片访问地址
        getImageUrl(path) {
            return "http://localhost:8085" + path;
        },
        //上传成功后的处理函数
        handleAvatarSuccess(res, file) {
            this.imageUrl = URL.createObjectURL(file.raw);
            //给avatar赋值
            this.form.pic = res.path;
            console.log("this.form.pic=" + this.form.pic);
        },
        //上传之前的处理函数
        beforeAvatarUpload(file) {
            const isJPG = (file.type === 'image/jpeg') || (file.type === 'image/png');
            const isLt10M = file.size / 1024 / 1024 < 10;
            if (!isJPG) {
                this.$message.error('上传头像图片只能是 JPG\png 格式!');
            }
            if (!isLt10M) {
                this.$message.error('上传头像图片大小不能超过 10MB!');
            }
            return isJPG && isLt10M;
        },
        // 上传音乐成功后的处理函数
        handleUploadMusicSuccess(res, file) {
            this.fileList = res;
            //this.form.url = res.url
            console.log("res[0].name=" + res.url);
            //  将上传的音乐路径保存到url
            this.form.url = res.url;
        },
        //记录条数的变化
        handleSizeChange(val) {
            console.log(`每页 ${val} 条`);
            //变更查询条数
            this.size = val;
            //查询数据
            this.query();
        },
        //页码的变化
        handleCurrentChange(val) {
            console.log(`当前页: ${val}`);
            //变更当前页码
            this.pageNum = val;
            //查询数据
            this.query();
        },
        //点击新增
        handleAdd() {
            //实现对话框
            this.dialogVisible = true;
            //清空表单
            this.form = {
                id: '',
                name: '',
                singerId: '',
                introduction: '',
                url: '',
                lyric: '',
                pic: '',
            }
            // 清空图片
            this.imageUrl = '';
        },
        //定义查询方法
        query() {
            request.get('/song/list', {
                params: {
                    name: this.name,
                    pageNum: this.pageNum,
                    size: this.size,
                }
            }).then((res) => {
                console.log(res);
                //给tableData赋值
                this.tableData = res.list;
                this.total = res.total;
            });
        },
        // 编辑请求提交
        submit() {
            //发起请求操作
            request.post('/song/update', this.form).then(res => {
                //判断是否成功
                if (res.success) {
                    //修改成功-提示
                    this.$message({
                        message: '修改成功',
                        type: 'success'
                    });
                    //关闭对话框
                    this.dialogVisible = false;
                    //重新查询
                    this.query();
                } else {
                    //修改失败-提示
                    this.$message.error('修改错误');
                }
            });
        },
        // 点击编辑
        handleEdit(index, row) {
            console.log(index, row);
            //显示对话框
            this.dialogVisible = true;
            //将row赋值到form
            this.form.id = row.id;
            this.form.name = row.name;
            this.form.singerId = row.singerId;
            this.form.introduction = row.introduction;
            this.form.url = row.url;
            this.form.lyric = row.lyric;
            // 图片原封不动赋值
            this.form.pic = row.pic;
            this.imageUrl = this.getImageUrl(row.pic);
        },
        handleDelete(index, row) {
            //发起删除请求
            request.get('/song/delete?id=' + row.id).then(res => {
                //判断是否成功
                if (res.success) {
                    //删除成功-提示
                    this.$message({
                        message: '删除成功',
                        type: 'success'
                    });
                    //重新查询
                    this.query();
                } else {
                    //修改失败-提示
                    this.$message.error('删除错误');
                }
            });
        },
        handleClose(done) {
            this.$confirm('确认关闭？')
                .then(_ => {
                    done();
                })
                .catch(_ => { });
        }
    }
}
</script>


<style>
.avatar-uploader .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
}

.avatar-uploader .el-upload:hover {
    border-color: #409EFF;
}

.avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    line-height: 178px;
    text-align: center;
}

.avatar {
    width: 178px;
    height: 178px;
    display: block;
}
</style>