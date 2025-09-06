// script.js

document.addEventListener('DOMContentLoaded', function() {
    // التحقق من تسجيل الدخول
    const loginForm = document.getElementById('login-form');
    const logoutLink = document.getElementById('logout');
    const errorMessage = document.getElementById('error-message');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            // التحقق من المستخدمين المسجلين
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.username === username && u.password === password);

            if (user || (username === 'admin' && password === '1234')) {
                localStorage.setItem('loggedIn', 'true');
                localStorage.setItem('currentUser', username);
                localStorage.setItem('userRole', user ? 'user' : 'admin');
                // توجيه المستخدمين العاديين إلى لوحة التحكم، والمدير إلى الصفحة الرئيسية
                if (user) {
                    window.location.href = 'user-dashboard.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                if (errorMessage) {
                    errorMessage.style.display = 'block';
                }
            }
        });
    }

    if (!localStorage.getItem('loggedIn') && window.location.pathname !== '/login.html') {
        window.location.href = 'login.html';
    }

    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('loggedIn');
            localStorage.removeItem('currentUser');
            localStorage.removeItem('userRole');
            window.location.href = 'login.html';
        });
    }

    // التحقق من تسجيل دخول المدير
    const adminLoginForm = document.getElementById('admin-login-form');
    const adminErrorMessage = document.getElementById('admin-error-message');

    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('admin-username').value;
            const password = document.getElementById('admin-password').value;

            // التحقق من بيانات المدير (يمكن تخصيصها حسب الحاجة)
            if (username === 'admin' && password === 'admin123') {
                localStorage.setItem('loggedIn', 'true');
                localStorage.setItem('currentUser', username);
                localStorage.setItem('userRole', 'admin');
                window.location.href = 'index.html';
            } else {
                if (adminErrorMessage) {
                    adminErrorMessage.style.display = 'block';
                }
            }
        });
    }


    // حفظ بيانات المعلم
    const teacherForm = document.getElementById('teacher-info-form');
    if (teacherForm) {
        teacherForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const employeeNumber = document.getElementById('employee-number').value;
            const teacherName = document.getElementById('teacher-name').value;
            const specialization = document.getElementById('specialization').value;

            const teacherData = {
                employeeNumber,
                teacherName,
                specialization
            };

            // الحصول على القائمة الحالية
            let teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');

            const editIndex = localStorage.getItem('editIndex');
            if (editIndex !== null) {
                // تعديل المعلم الموجود
                teachersList[editIndex] = teacherData;
                localStorage.removeItem('editIndex');
                alert('تم تعديل بيانات المعلم بنجاح!');
            } else {
                // إضافة معلم جديد
                teachersList.push(teacherData);
                alert('تم حفظ بيانات المعلم بنجاح!');
            }

            // حفظ القائمة
            localStorage.setItem('teachersList', JSON.stringify(teachersList));

            // تحديث الجدول والقائمة
            displayTeachers();
            populateEditSelect();

            // مسح النموذج
            teacherForm.reset();
        });
    }

    // دالة عرض المعلمين في الجدول
    function displayTeachers() {
        const tbody = document.getElementById('teachers-tbody');
        if (tbody) {
            tbody.innerHTML = '';
            const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
            teachersList.forEach(teacher => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${teacher.employeeNumber}</td>
                    <td>${teacher.teacherName}</td>
                    <td>${teacher.specialization}</td>
                `;
                tbody.appendChild(row);
            });
        }
    }

    // عرض المعلمين عند تحميل الصفحة
    displayTeachers();
    populateEditSelect();


    // تعبئة قائمة التعديل
    function populateEditSelect() {
        const editSelect = document.getElementById('edit-teacher-select');
        if (editSelect) {
            editSelect.innerHTML = '<option value="">اختر معلم للتعديل...</option>';
            const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
            teachersList.forEach((teacher, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = `${teacher.employeeNumber} - ${teacher.teacherName}`;
                editSelect.appendChild(option);
            });
        }
    }

    // تعديل معلم
    const editBtn = document.getElementById('edit-btn');
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            const editSelect = document.getElementById('edit-teacher-select');
            const selectedIndex = editSelect.value;
            if (selectedIndex !== '') {
                const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
                const teacher = teachersList[selectedIndex];
                document.getElementById('employee-number').value = teacher.employeeNumber;
                document.getElementById('teacher-name').value = teacher.teacherName;
                document.getElementById('specialization').value = teacher.specialization;

                // حفظ الفهرس للتعديل
                localStorage.setItem('editIndex', selectedIndex);
                alert('تم تحميل بيانات المعلم للتعديل. قم بتعديل البيانات ثم اضغط حفظ.');
            }
        });
    }

    // حذف معلم
    const deleteBtn = document.getElementById('delete-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', function() {
            const editSelect = document.getElementById('edit-teacher-select');
            const selectedIndex = editSelect.value;
            if (selectedIndex !== '' && confirm('هل أنت متأكد من حذف هذا المعلم؟')) {
                let teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
                teachersList.splice(selectedIndex, 1);
                localStorage.setItem('teachersList', JSON.stringify(teachersList));
                displayTeachers();
                populateEditSelect();
                alert('تم حذف المعلم بنجاح!');
            }
        });
    }


    // البحث
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', function() {
            const query = searchInput.value.toLowerCase();
            const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
            const foundTeachers = teachersList.filter(teacher =>
                teacher.teacherName.toLowerCase().includes(query)
            );

            if (foundTeachers.length > 0) {
                let message = 'تم العثور على:\n';
                foundTeachers.forEach(teacher => {
                    message += `- ${teacher.teacherName}\n`;
                });
                alert(message);
            } else {
                alert('لم يتم العثور على معلم بهذا الاسم');
            }
        });
    }
});

// دالة اختيار الخيار في ملف الإنجاز
function selectOption(option) {
    const selectedDiv = document.getElementById('selected-option');
    const experimentalIframe = document.getElementById('experimental-iframe');
    const notebookIframe = document.getElementById('notebook-iframe');
    const summaryIframe = document.getElementById('summary-iframe');
    const activitiesIframe = document.getElementById('activities-iframe');
    const lessonsIframe = document.getElementById('lessons-iframe');
    const developmentIframe = document.getElementById('development-iframe');
    const schoolInitiativesIframe = document.getElementById('school-initiatives-iframe');
    const communityInitiativesIframe = document.getElementById('community-initiatives-iframe');
    const otherIframe = document.getElementById('other-iframe');
    if (selectedDiv) {
        selectedDiv.textContent = 'تم اختيار: ' + option;
        alert('تم اختيار: ' + option);
    }

    // إخفاء iframe PDF ورسالته عند اختيار خيارات أخرى
    const pdfViewer = document.getElementById('pdf-viewer');
    if (pdfViewer) {
        pdfViewer.style.display = 'none';
    }
    const pdfMessage = document.getElementById('pdf-message');
    if (pdfMessage) {
        pdfMessage.style.display = 'none';
    }
    if (option === 'اختبار تجريبي' && experimentalIframe) {
        experimentalIframe.style.display = 'block';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'كراسة طالب' && notebookIframe) {
        notebookIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'ملخص للمادة' && summaryIframe) {
        summaryIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'أنشطة إلكترونية' && activitiesIframe) {
        activitiesIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'حصص نموذجية' && lessonsIframe) {
        lessonsIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'تنمية مهني' && developmentIframe) {
        developmentIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'مبادرات مدرسية' && schoolInitiativesIframe) {
        schoolInitiativesIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'مبادرات مجتمعية' && communityInitiativesIframe) {
        communityInitiativesIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    } else if (option === 'أخرى' && otherIframe) {
        otherIframe.style.display = 'block';
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
    } else {
        if (experimentalIframe) experimentalIframe.style.display = 'none';
        if (notebookIframe) notebookIframe.style.display = 'none';
        if (summaryIframe) summaryIframe.style.display = 'none';
        if (activitiesIframe) activitiesIframe.style.display = 'none';
        if (lessonsIframe) lessonsIframe.style.display = 'none';
        if (developmentIframe) developmentIframe.style.display = 'none';
        if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
        if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
        if (otherIframe) otherIframe.style.display = 'none';
    }
}

// معالجة إرفاق ملف PDF
const pdfFileInput = document.getElementById('pdf-file');
if (pdfFileInput) {
    pdfFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.type === 'application/pdf') {
                alert('تم إرفاق ملف PDF بنجاح: ' + file.name);
            } else {
                alert('يرجى اختيار ملف PDF فقط');
                pdfFileInput.value = '';
            }
        }
    });
}

// معالجة إضافة صور
const imageFileInput = document.getElementById('image-file');
if (imageFileInput) {
    imageFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.type.startsWith('image/')) {
                alert('تم إضافة الصورة بنجاح: ' + file.name);
            } else {
                alert('يرجى اختيار ملف صورة فقط');
                imageFileInput.value = '';
            }
        }
    });
}

// وظائف تقييم المعلمين
function populateTeacherSelect() {
    const teacherSelect = document.getElementById('teacher-select');
    if (teacherSelect) {
        teacherSelect.innerHTML = '<option value="">اختر معلم...</option>';
        const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
        teachersList.forEach((teacher, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${teacher.employeeNumber} - ${teacher.teacherName}`;
            teacherSelect.appendChild(option);
        });
    }
}


// حفظ تقييم المعلم
const teacherEvaluationForm = document.getElementById('teacher-evaluation-form');
if (teacherEvaluationForm) {
    teacherEvaluationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const teacherIndex = document.getElementById('teacher-select').value;
        const date = document.getElementById('evaluation-date').value;
        const rating = document.getElementById('performance-rating').value;
        const comments = document.getElementById('comments').value;
        const attachmentInput = document.getElementById('attachment');
        let attachment = null;

        if (attachmentInput.files[0]) {
            // في تطبيق حقيقي، يجب رفع الملف إلى خادم
            // هنا سنحفظ اسم الملف فقط كمثال
            attachment = attachmentInput.files[0].name;
        }

        const evaluationData = {
            teacherIndex: parseInt(teacherIndex),
            date,
            rating: parseInt(rating),
            comments,
            attachment
        };

        let evaluationsList = JSON.parse(localStorage.getItem('evaluationsList') || '[]');
        evaluationsList.push(evaluationData);
        localStorage.setItem('evaluationsList', JSON.stringify(evaluationsList));

        alert('تم حفظ التقييم بنجاح!');
        displayEvaluations();
        teacherEvaluationForm.reset();
    });
}

// تحميل البيانات عند تحميل الصفحة
populateTeacherSelect();
displayEvaluations();

// وظائف ملف الإنجاز مع اسم الشخص الذي رفع الملفات
function displayUploadedFiles() {
    const uploadedFilesList = document.getElementById('uploaded-files-list');
    if (uploadedFilesList) {
        uploadedFilesList.innerHTML = '';
        const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');

        uploadedFiles.forEach((file, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="file-info">
                    <strong>${file.name}</strong> - مرفوع بواسطة: ${file.uploader}<br>
                    رقم الوظيفي: ${file.employeeNumber || 'غير محدد'} - التخصص: ${file.specialization || 'غير محدد'}<br>
                    التاريخ: ${file.date}
                </div>
                <div class="file-actions">
                    ${file.type === 'pdf' ? '<a href="#" onclick="viewFile(\'' + file.name + '\')">عرض PDF</a>' :
                      file.type === 'video' ? '<a href="#" onclick="viewFile(\'' + file.name + '\')">عرض الفيديو</a>' :
                      '<a href="#" onclick="viewFile(\'' + file.name + '\')">عرض الصورة</a>'}
                    <button onclick="editFile(${index})" class="edit-btn">تعديل</button>
                    <button onclick="deleteFile(${index})" class="delete-btn">حذف</button>
                </div>
            `;
            uploadedFilesList.appendChild(li);
        });
    }
}

function saveUploadedFile(fileName, fileType, uploader, employeeNumber, specialization) {
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    const fileData = {
        name: fileName,
        type: fileType,
        uploader: uploader || 'غير محدد',
        employeeNumber: employeeNumber || 'غير محدد',
        specialization: specialization || 'غير محدد',
        date: new Date().toLocaleDateString('ar-SA')
    };
    uploadedFiles.push(fileData);
    localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
    displayUploadedFiles();
}

function viewFile(fileName) {
    const pdfViewer = document.getElementById('pdf-viewer');
    const experimentalIframe = document.getElementById('experimental-iframe');
    const notebookIframe = document.getElementById('notebook-iframe');
    const summaryIframe = document.getElementById('summary-iframe');
    const activitiesIframe = document.getElementById('activities-iframe');
    const lessonsIframe = document.getElementById('lessons-iframe');
    const developmentIframe = document.getElementById('development-iframe');
    const schoolInitiativesIframe = document.getElementById('school-initiatives-iframe');
    const communityInitiativesIframe = document.getElementById('community-initiatives-iframe');
    const otherIframe = document.getElementById('other-iframe');

    // إخفاء جميع iframes
    if (experimentalIframe) experimentalIframe.style.display = 'none';
    if (notebookIframe) notebookIframe.style.display = 'none';
    if (summaryIframe) summaryIframe.style.display = 'none';
    if (activitiesIframe) activitiesIframe.style.display = 'none';
    if (lessonsIframe) lessonsIframe.style.display = 'none';
    if (developmentIframe) developmentIframe.style.display = 'none';
    if (schoolInitiativesIframe) schoolInitiativesIframe.style.display = 'none';
    if (communityInitiativesIframe) communityInitiativesIframe.style.display = 'none';
    if (otherIframe) otherIframe.style.display = 'none';

    if (fileName.toLowerCase().endsWith('.pdf')) {
        // عرض PDF داخل iframe
        if (pdfViewer) {
            // التحقق من وجود الملف في localStorage أولاً
            const storedFile = localStorage.getItem('uploaded_file_' + fileName);
            if (storedFile) {
                const fileData = JSON.parse(storedFile);
                pdfViewer.src = fileData.data;
            } else {
                // محاولة تحميل من مجلد uploads
                pdfViewer.src = 'uploads/' + fileName;
            }
            pdfViewer.style.display = 'block';

            // إظهار رسالة PDF
            const pdfMessage = document.getElementById('pdf-message');
            if (pdfMessage) {
                pdfMessage.style.display = 'block';
            }

            // التمرير إلى أعلى الصفحة لعرض PDF
            pdfViewer.scrollIntoView({ behavior: 'smooth' });
        }
    } else {
        // للملفات الأخرى، فتح في نافذة منفصلة
        const storedFile = localStorage.getItem('uploaded_file_' + fileName);
        if (storedFile) {
            const fileData = JSON.parse(storedFile);
            window.open(fileData.data, '_blank');
        } else {
            window.open('uploads/' + fileName, '_blank');
        }
    }
}

function editFile(index) {
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    const file = uploadedFiles[index];

    if (file) {
        // إنشاء نموذج تعديل منبثق
        const newUploader = prompt('أدخل اسم الشخص الجديد:', file.uploader);
        if (newUploader !== null && newUploader.trim() !== '') {
            const newEmployeeNumber = prompt('أدخل رقم الوظيفي الجديد:', file.employeeNumber || '');
            const newSpecialization = prompt('أدخل التخصص الجديد:', file.specialization || '');

            file.uploader = newUploader.trim();
            file.employeeNumber = newEmployeeNumber ? newEmployeeNumber.trim() : file.employeeNumber;
            file.specialization = newSpecialization ? newSpecialization.trim() : file.specialization;

            localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
            displayUploadedFiles();
            displayUploadedFilesInAchievements();
            alert('تم تعديل بيانات الشخص بنجاح!');
        }
    }
}

function deleteFile(index) {
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');

    if (confirm('هل أنت متأكد من حذف هذا الملف؟')) {
        uploadedFiles.splice(index, 1);
        localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
        displayUploadedFiles();
        displayUploadedFilesInAchievements();
        alert('تم حذف الملف بنجاح!');
    }
}

// تحديث معالجات الملفات لتخزين الملفات مؤقتاً بدلاً من الرفع التلقائي
const pdfFileInputUpdated = document.getElementById('pdf-file');
if (pdfFileInputUpdated) {
    pdfFileInputUpdated.addEventListener('change', function(e) {
        const file = e.target.files[0];

        if (file) {
            if (file.type === 'application/pdf') {
                selectedPDFFile = file;
                alert('تم اختيار ملف PDF: ' + file.name + '\nانقر على "موافقة الرفع" لإكمال العملية');
            } else {
                alert('يرجى اختيار ملف PDF فقط');
                pdfFileInputUpdated.value = '';
                selectedPDFFile = null;
            }
        }
    });
}

const imageFileInputUpdated = document.getElementById('image-file');
if (imageFileInputUpdated) {
    imageFileInputUpdated.addEventListener('change', function(e) {
        const file = e.target.files[0];

        if (file) {
            if (file.type.startsWith('image/')) {
                selectedImageFile = file;
                alert('تم اختيار الصورة: ' + file.name + '\nانقر على "موافقة الرفع" لإكمال العملية');
            } else {
                alert('يرجى اختيار ملف صورة فقط');
                imageFileInputUpdated.value = '';
                selectedImageFile = null;
            }
        }
    });
}

const videoFileInput = document.getElementById('video-file');
if (videoFileInput) {
    videoFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];

        if (file) {
            if (file.type.startsWith('video/')) {
                selectedVideoFile = file;
                alert('تم اختيار الفيديو: ' + file.name + '\nانقر على "موافقة الرفع" لإكمال العملية');
            } else {
                alert('يرجى اختيار ملف فيديو فقط');
                videoFileInput.value = '';
                selectedVideoFile = null;
            }
        }
    });
}

// تحميل الملفات المرفوعة عند تحميل الصفحة
displayUploadedFiles();

// عرض الملفات المرفوعة في صفحة ملف الإنجاز
function displayUploadedFilesInAchievements() {
    const uploadedFilesDisplay = document.getElementById('uploaded-files-display');
    if (uploadedFilesDisplay) {
        const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');

        if (uploadedFiles.length > 0) {
            let html = '<ul>';
            uploadedFiles.forEach((file, index) => {
                html += `
                    <li>
                        <div class="file-info">
                            <strong>${file.name}</strong> - مرفوع بواسطة: ${file.uploader}<br>
                            رقم الوظيفي: ${file.employeeNumber || 'غير محدد'} - التخصص: ${file.specialization || 'غير محدد'}<br>
                            التاريخ: ${file.date}
                        </div>
                        <div class="file-actions">
                            <a href="#" onclick="viewFile('${file.name}')" class="attachment-link">عرض المرفق</a>
                            <button onclick="editFile(${index})" class="edit-btn">تعديل</button>
                            <button onclick="deleteFile(${index})" class="delete-btn">حذف</button>
                        </div>
                    </li>
                `;
            });
            html += '</ul>';
            uploadedFilesDisplay.innerHTML = html;
        } else {
            uploadedFilesDisplay.innerHTML = '<p>لا توجد ملفات مرفوعة بعد.</p>';
        }
    }
}

// تحميل الملفات في صفحة ملف الإنجاز
displayUploadedFilesInAchievements();

// متغيرات لتخزين الملفات المختارة مؤقتاً
let selectedPDFFile = null;
let selectedImageFile = null;
let selectedVideoFile = null;

// وظيفة التحقق من البيانات المطلوبة
function validateUploadData() {
    const uploaderName = document.getElementById('uploader-name')?.value?.trim();
    const employeeNumber = document.getElementById('uploader-employee-number')?.value?.trim();
    const specialization = document.getElementById('uploader-specialization')?.value;

    if (!uploaderName) {
        alert('يرجى إدخال اسم الشخص الذي يرفع الملفات');
        return false;
    }

    if (!employeeNumber) {
        alert('يرجى إدخال رقم الوظيفي');
        return false;
    }

    if (!specialization) {
        alert('يرجى اختيار التخصص');
        return false;
    }

    if (!selectedPDFFile && !selectedImageFile) {
        alert('يرجى اختيار ملف للرفع');
        return false;
    }

    return true;
}

// وظيفة رفع الملفات المختارة
function uploadSelectedFiles() {
    if (!validateUploadData()) {
        return;
    }

    const uploader = document.getElementById('uploader-name').value.trim();
    const employeeNumber = document.getElementById('uploader-employee-number').value.trim();
    const specialization = document.getElementById('uploader-specialization').value;

    // في تطبيق حقيقي، يجب رفع الملفات إلى الخادم وحفظها في مجلد uploads
    // هنا سنحاكي العملية باستخدام localStorage للمعلومات ومحاكاة حفظ الملف

    if (selectedPDFFile) {
        // محاكاة حفظ الملف في مجلد uploads
        saveFileToUploads(selectedPDFFile);
        saveUploadedFile(selectedPDFFile.name, 'pdf', uploader, employeeNumber, specialization);
        alert('تم رفع ملف PDF بنجاح: ' + selectedPDFFile.name);
    }

    if (selectedImageFile) {
        saveFileToUploads(selectedImageFile);
        saveUploadedFile(selectedImageFile.name, 'image', uploader, employeeNumber, specialization);
        alert('تم رفع الصورة بنجاح: ' + selectedImageFile.name);
    }

    if (selectedVideoFile) {
        saveFileToUploads(selectedVideoFile);
        saveUploadedFile(selectedVideoFile.name, 'video', uploader, employeeNumber, specialization);
        alert('تم رفع الفيديو بنجاح: ' + selectedVideoFile.name);
    }

    // إعادة تعيين المتغيرات والنماذج
    selectedPDFFile = null;
    selectedImageFile = null;
    selectedVideoFile = null;
    document.getElementById('pdf-file').value = '';
    document.getElementById('image-file').value = '';
    const videoInput = document.getElementById('video-file');
    if (videoInput) videoInput.value = '';
}

// وظيفة محاكاة حفظ الملف في مجلد uploads
function saveFileToUploads(file) {
    // في تطبيق حقيقي، سيتم رفع الملف فعلياً إلى الخادم
    // هنا نحاكي العملية باستخدام FileReader للحصول على البيانات
    const reader = new FileReader();
    reader.onload = function(e) {
        // حفظ بيانات الملف في localStorage (للأغراض التجريبية فقط)
        const fileData = {
            name: file.name,
            type: file.type,
            data: e.target.result,
            size: file.size
        };
        localStorage.setItem('uploaded_file_' + file.name, JSON.stringify(fileData));
    };
    reader.readAsDataURL(file);
}

// معالج حدث زر الموافقة
const approveUploadBtn = document.getElementById('approve-upload-btn');
if (approveUploadBtn) {
    approveUploadBtn.addEventListener('click', uploadSelectedFiles);
}

// وظائف تقييم المعلمين الجديدة
function viewEvaluation(index) {
    const evaluationsList = JSON.parse(localStorage.getItem('evaluationsList') || '[]');
    const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
    const evaluation = evaluationsList[index];
    const teacher = teachersList[evaluation.teacherIndex];

    const modal = document.getElementById('evaluation-modal');
    const detailsDiv = document.getElementById('evaluation-details');

    if (modal && detailsDiv) {
        detailsDiv.innerHTML = `
            <div class="evaluation-detail">
                <strong>اسم المعلم:</strong> ${teacher ? teacher.teacherName : 'غير معروف'}
            </div>
            <div class="evaluation-detail">
                <strong>رقم الوظيفي:</strong> ${teacher ? teacher.employeeNumber : 'غير معروف'}
            </div>
            <div class="evaluation-detail">
                <strong>التخصص:</strong> ${teacher ? teacher.specialization : 'غير معروف'}
            </div>
            <div class="evaluation-detail">
                <strong>تاريخ التقييم:</strong> ${evaluation.date}
            </div>
            <div class="evaluation-detail">
                <strong>تقييم الأداء:</strong>
                <div class="rating-stars">
                    ${generateStars(evaluation.rating)}
                    <span class="rating-number">${evaluation.rating}/10</span>
                </div>
            </div>
            <div class="evaluation-detail">
                <strong>ملاحظات:</strong>
                <div class="comments-box">${evaluation.comments || 'لا توجد ملاحظات'}</div>
            </div>
            <div class="evaluation-detail">
                <strong>المرفقات:</strong>
                ${evaluation.attachment ? `<a href="${evaluation.attachment}" target="_blank" class="attachment-link">عرض المرفق</a>` : 'لا يوجد مرفق'}
            </div>
        `;

        modal.style.display = 'block';

        // إغلاق النافذة عند النقر على X
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.onclick = function() {
                modal.style.display = 'none';
            }
        }

        // إغلاق النافذة عند النقر خارجها
        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        }
    }
}

// دالة لإنشاء نجوم التقييم
function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 10; i++) {
        if (i <= rating) {
            stars += '<i class="fas fa-star star-filled"></i>';
        } else {
            stars += '<i class="far fa-star star-empty"></i>';
        }
    }
    return stars;
}

// وظيفة عرض المرفقات في تقييم المعلمين
function viewAttachment(attachmentName) {
    const attachmentViewer = document.getElementById('attachment-viewer');
    const attachmentMessage = document.getElementById('attachment-message');

    if (attachmentViewer && attachmentMessage) {
        // إخفاء أي iframe آخر قد يكون مفتوحاً
        const pdfViewer = document.getElementById('pdf-viewer');
        if (pdfViewer) pdfViewer.style.display = 'none';
        const pdfMessage = document.getElementById('pdf-message');
        if (pdfMessage) pdfMessage.style.display = 'none';

        if (attachmentName.toLowerCase().endsWith('.pdf')) {
            // عرض PDF داخل iframe
            attachmentViewer.src = 'uploads/' + attachmentName;
            attachmentViewer.style.display = 'block';
            attachmentMessage.style.display = 'block';
            attachmentMessage.querySelector('h3').textContent = 'عرض ملف PDF';
            attachmentMessage.querySelector('p').textContent = 'يمكنك التمرير في الملف والتكبير/التصغير باستخدام أزرار التحكم في المتصفح.';
        } else if (attachmentName.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/)) {
            // عرض الصور داخل iframe
            attachmentViewer.src = 'uploads/' + attachmentName;
            attachmentViewer.style.display = 'block';
            attachmentMessage.style.display = 'block';
            attachmentMessage.querySelector('h3').textContent = 'عرض الصورة';
            attachmentMessage.querySelector('p').textContent = 'يمكنك التكبير والتصغير في الصورة باستخدام أزرار التحكم في المتصفح.';
        } else {
            // للملفات الأخرى، فتح في نافذة منفصلة
            window.open('uploads/' + attachmentName, '_blank');
            return;
        }

        // التمرير إلى المرفق
        attachmentViewer.scrollIntoView({ behavior: 'smooth' });
    }
}


function deleteEvaluation(index) {
    if (confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
        let evaluationsList = JSON.parse(localStorage.getItem('evaluationsList') || '[]');
        evaluationsList.splice(index, 1);
        localStorage.setItem('evaluationsList', JSON.stringify(evaluationsList));
        displayEvaluations();
        alert('تم حذف التقييم بنجاح!');
    }
}

function sendToWhatsApp(index) {
    const evaluationsList = JSON.parse(localStorage.getItem('evaluationsList') || '[]');
    const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');
    const evaluation = evaluationsList[index];
    const teacher = teachersList[evaluation.teacherIndex];

    const message = `تقييم المعلم:
اسم المعلم: ${teacher ? teacher.teacherName : 'غير معروف'}
تاريخ التقييم: ${evaluation.date}
تقييم الأداء: ${evaluation.rating}/10
ملاحظات: ${evaluation.comments}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// وظيفة البحث في التقييمات
function searchEvaluations() {
    const searchInput = document.getElementById('evaluation-search');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const tbody = document.getElementById('evaluations-tbody');

    if (tbody) {
        const rows = tbody.querySelectorAll('tr');
        rows.forEach(row => {
            const teacherName = row.cells[0].textContent.toLowerCase();
            if (teacherName.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }
}

// تعديل دالة displayEvaluations لتعيد عرض جميع الصفوف
function displayEvaluations() {
    const tbody = document.getElementById('evaluations-tbody');
    if (tbody) {
        tbody.innerHTML = '';
        const evaluationsList = JSON.parse(localStorage.getItem('evaluationsList') || '[]');
        const teachersList = JSON.parse(localStorage.getItem('teachersList') || '[]');

        evaluationsList.forEach((evaluation, index) => {
            const teacher = teachersList[evaluation.teacherIndex];
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${teacher ? teacher.teacherName : 'غير معروف'}</td>
                <td>${evaluation.date}</td>
                <td>${evaluation.rating}/10</td>
                <td>${evaluation.comments}</td>
                <td>${evaluation.attachment ? `<a href="#" onclick="viewAttachment('${evaluation.attachment}')" class="attachment-link">عرض المرفق</a>` : 'لا يوجد'}</td>
                <td>
                    <button onclick="viewEvaluation(${index})" class="btn-3d btn-view" title="عرض"><i class="fas fa-eye evaluation-icon"></i> عرض</button>
                    <button onclick="deleteEvaluation(${index})" class="btn-3d btn-delete" title="حذف"><i class="fas fa-trash evaluation-icon"></i> حذف</button>
                    <button onclick="sendToWhatsApp(${index})" class="btn-3d btn-whatsapp" title="إرسال على واتساب"><i class="fab fa-whatsapp evaluation-icon"></i> واتساب</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // إعادة تطبيق البحث بعد تحديث الجدول
    searchEvaluations();
}

// إضافة مستمع للبحث
document.addEventListener('DOMContentLoaded', function() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('evaluation-search');

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', searchEvaluations);
        searchInput.addEventListener('input', searchEvaluations);
    }
});

// وظائف النافذة المنبثقة لتسجيل الدخول في صفحة تقييم المعلمين
document.addEventListener('DOMContentLoaded', function() {
    const loginIcon = document.getElementById('login-icon');
    const loginModal = document.getElementById('login-modal');
    const quickLoginForm = document.getElementById('quick-login-form');
    const quickLoginError = document.getElementById('quick-login-error');

    if (loginIcon) {
        loginIcon.addEventListener('click', function(e) {
            e.preventDefault();
            if (loginModal) {
                loginModal.style.display = 'block';
            }
        });
    }

    if (quickLoginForm) {
        quickLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('quick-username').value;
            const password = document.getElementById('quick-password').value;

            // التحقق من المستخدمين المسجلين
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.username === username && u.password === password);

            if (user || (username === 'admin' && password === '1234')) {
                localStorage.setItem('loggedIn', 'true');
                localStorage.setItem('currentUser', username);
                localStorage.setItem('userRole', user ? 'user' : 'admin');
                // توجيه المستخدمين العاديين إلى لوحة التحكم، والمدير إلى الصفحة الرئيسية
                if (user) {
                    window.location.href = 'user-dashboard.html';
                } else {
                    window.location.reload(); // إعادة تحميل الصفحة لتحديث الحالة للمدير
                }
            } else {
                if (quickLoginError) {
                    quickLoginError.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
                    quickLoginError.style.display = 'block';
                }
            }
        });
    }

    // إغلاق النافذة المنبثقة عند النقر على X
    const closeButtons = document.querySelectorAll('.close-modal');
    closeButtons.forEach(button => {
        button.onclick = function() {
            const modal = button.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        }
    });

    // إغلاق النافذة المنبثقة عند النقر خارجها
    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    }
});

// وظائف إنشاء حساب جديد ونسيان كلمة السر
document.addEventListener('DOMContentLoaded', function() {
    const registerLink = document.getElementById('register-link');
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    const registerForm = document.getElementById('register-form');
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    const loginForm = document.getElementById('login-form');
    const registerFormElement = document.getElementById('register-form-element');
    const forgotPasswordFormElement = document.getElementById('forgot-password-form-element');
    const registerError = document.getElementById('register-error');
    const forgotError = document.getElementById('forgot-error');

    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerForm.style.display = 'block';
            forgotPasswordForm.style.display = 'none';
            loginForm.style.display = 'none';
        });
    }

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            forgotPasswordForm.style.display = 'block';
            registerForm.style.display = 'none';
            loginForm.style.display = 'none';
        });
    }

    if (registerFormElement) {
        registerFormElement.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('new-username').value;
            const password = document.getElementById('new-password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                registerError.textContent = 'كلمة المرور وتأكيدها غير متطابقين';
                registerError.style.display = 'block';
                return;
            }

            // التحقق من وجود المستخدم
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const existingUser = users.find(user => user.username === username);
            if (existingUser) {
                registerError.textContent = 'اسم المستخدم موجود بالفعل';
                registerError.style.display = 'block';
                return;
            }

            // حفظ المستخدم الجديد
            users.push({ username, password });
            localStorage.setItem('users', JSON.stringify(users));

            alert('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
            registerFormElement.reset();
        });
    }

    if (forgotPasswordFormElement) {
        forgotPasswordFormElement.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('reset-username').value;

            // التحقق من وجود المستخدم
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(user => user.username === username);
            if (!user) {
                forgotError.textContent = 'اسم المستخدم غير موجود';
                forgotError.style.display = 'block';
                return;
            }

            // في تطبيق حقيقي، يجب إرسال رابط إعادة التعيين عبر البريد الإلكتروني
            alert('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني (محاكاة)');
            forgotPasswordForm.style.display = 'none';
            loginForm.style.display = 'block';
            forgotPasswordFormElement.reset();
        });
    }
});
